const { query } = require('../db/pool')
const { SavingsAccount, CurrentAccount, AccountRequest, Account } = require('../models')
const { publishNotificationEvent, publishAuditEvent, publishAccountRequestEvent } = require('../kafka/producer')
const oracledb = require('oracledb')

// Helper to fetch the staff's branch ID
async function getStaffBranchId(staffId) {
  const result = await query(`SELECT branch_id FROM users WHERE id = :staffId`, { staffId })
  if (result.rows.length === 0) throw new Error('Staff not found')
  if (!result.rows[0].BRANCH_ID) throw new Error('Staff is not assigned to a branch')
  return result.rows[0].BRANCH_ID
}

// ─── HELPER: FETCH AND BUILD ACCOUNT WITH BRANCH CHECK ───────────────────────
async function fetchAccountScopedByNumber(accountNumber, branchId) {
  const result = await query(
    `SELECT a.*, u.branch_id 
     FROM accounts a 
     JOIN users u ON a.user_id = u.id 
     WHERE a.account_number = :accountNumber`,
    { accountNumber }
  )

  if (result.rows.length === 0) throw new Error('Account not found')
  
  const row = result.rows[0]
  if (row.BRANCH_ID !== branchId) throw new Error('Account does not belong to your branch')

  if (row.STATUS === 'disabled') throw new Error('Account is disabled')
  if (row.STATUS !== 'approved') throw new Error('Account is not active')

  return row.TYPE === 'savings'
    ? new SavingsAccount(row)
    : new CurrentAccount(row)
}

async function getClients(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    console.log(branchId)
    const result = await query(`
      SELECT id, first_name, last_name, email, is_active, created_at 
      FROM users 
      WHERE role = 'user' AND branch_id = :branchId
      ORDER BY created_at DESC
    `, { branchId })
    res.status(200).json({ success: true, data: result.rows })
  } catch (err) {
    next(err)
  }
}

async function getAccountByNumber(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    const { accountNumber } = req.params
    const account = await fetchAccountScopedByNumber(accountNumber, branchId)

    res.status(200).json({ success: true, data: account.toJSON() })
  } catch (err) {
    if (['Account not found', 'Account does not belong to your branch'].includes(err.message)) {
      return res.status(404).json({ success: false, message: err.message })
    }
    next(err)
  }
}

async function deposit(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    const { accountNumber, amount } = req.body
    const staffId = req.user.sub

    if (!accountNumber || !amount) {
      return res.status(400).json({ success: false, message: 'accountNumber and amount are required' })
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' })
    }

    const account = await fetchAccountScopedByNumber(accountNumber, branchId)

    await query(
      `BEGIN proc_deposit(:accountId, :amount, :initiatedBy); END;`,
      { accountId: account.id, amount, initiatedBy: staffId }
    )

    await publishNotificationEvent({
      userId: account.userId,
      title: 'Deposit Successful',
      message: `A deposit of ₦${amount.toLocaleString()} has been made to your ${account.type} account (${account.accountNumber}) by a branch staff.`,
      type: 'deposit',
    })

    await publishAuditEvent({
      userId: staffId,
      action: 'STAFF_DEPOSIT',
      entity: 'accounts',
      entityId: account.id,
      metadata: { amount, accountNumber: account.accountNumber, targetUserId: account.userId },
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: `Deposit of ₦${amount.toLocaleString()} initiated successfully`,
    })

  } catch (err) {
    if (['Account not found', 'Account does not belong to your branch', 'Account is disabled', 'Account is not active'].includes(err.message)) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

async function withdraw(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    const { accountNumber, amount } = req.body
    const staffId = req.user.sub

    if (!accountNumber || !amount) {
      return res.status(400).json({ success: false, message: 'accountNumber and amount are required' })
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' })
    }

    const account = await fetchAccountScopedByNumber(accountNumber, branchId)
    account.withdraw(amount) // enforces limits locally before hitting proc

    await query(
      `BEGIN proc_withdraw(:accountId, :amount, :initiatedBy); END;`,
      { accountId: account.id, amount, initiatedBy: staffId }
    )

    await publishNotificationEvent({
      userId: account.userId,
      title: 'Withdrawal Processed',
      message: `A withdrawal of ₦${amount.toLocaleString()} has been made from your ${account.type} account (${account.accountNumber}) at the branch.`,
      type: 'withdrawal',
    })

    await publishAuditEvent({
      userId: staffId,
      action: 'STAFF_WITHDRAWAL',
      entity: 'accounts',
      entityId: account.id,
      metadata: { amount, accountNumber: account.accountNumber, targetUserId: account.userId },
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: `Withdrawal of ₦${amount.toLocaleString()} initiated successfully`,
    })

  } catch (err) {
    if ([
      'Account not found', 'Account does not belong to your branch',
      'Account is disabled', 'Account is not active',
      'Insufficient funds. Savings account must maintain a minimum balance of ₦1000',
      'Overdraft limit of ₦50000 exceeded', 'Withdrawal amount must be positive',
    ].includes(err.message)) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

async function getRequests(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    const result = await query(`
      SELECT ar.*,
             u.first_name || ' ' || u.last_name AS user_name,
             u.email AS user_email
      FROM account_requests ar
      JOIN users u ON ar.user_id = u.id
      WHERE u.branch_id = :branchId AND ar.status = 'pending'
      ORDER BY ar.created_at DESC
    `, { branchId })

    const requests = result.rows.map(row => ({
      ...new AccountRequest(row).toJSON(),
      user: {
        name: row.USER_NAME,
        email: row.USER_EMAIL,
        id: row.USER_ID
      }
    }))

    res.status(200).json({ success: true, data: requests })
  } catch (err) {
    next(err)
  }
}

async function processRequest(req, res, next) {
  try {
    const branchId = await getStaffBranchId(req.user.sub)
    const { id, action } = req.params
    const staffId = req.user.sub

    const result = await query(`
      SELECT ar.* FROM account_requests ar
      JOIN users u ON ar.user_id = u.id
      WHERE ar.id = :id AND u.branch_id = :branchId
    `, { id, branchId })

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found in your branch' })

    const request = new AccountRequest(result.rows[0])

    if (action === 'approve') {
      request.approve(staffId)
      let accountNumber
      let isUnique = false
      while (!isUnique) {
        accountNumber = Account.generateAccountNumber()
        const check = await query(`SELECT id FROM accounts WHERE account_number = :accountNumber`, { accountNumber })
        isUnique = check.rows.length === 0
      }

      await query(`INSERT INTO accounts (user_id, type, balance, account_number, status) VALUES (:userId, :accountType, 0, :accountNumber, 'approved')`,
        { userId: request.userId, accountType: request.accountType, accountNumber })
      await query(`UPDATE account_requests SET status = 'approved', reviewed_by = :staffId, reviewed_at = SYSTIMESTAMP WHERE id = :id`,
        { staffId, id })

      await publishAccountRequestEvent({ requestId: request.id, userId: request.userId, status: 'approved', accountType: request.accountType, reviewedBy: staffId })
      await publishNotificationEvent({ userId: request.userId, title: 'Account Request Approved', message: `Your ${request.accountType} account has been approved. Account number: ${accountNumber}`, type: 'account_approved' })
      res.status(200).json({ success: true, message: 'Request approved', data: { accountNumber } })
    } else if (action === 'reject') {
      request.reject(staffId)
      await query(`UPDATE account_requests SET status = 'rejected', reviewed_by = :staffId, reviewed_at = SYSTIMESTAMP WHERE id = :id`, { staffId, id })
      await publishAccountRequestEvent({ requestId: request.id, userId: request.userId, status: 'rejected', accountType: request.accountType, reviewedBy: staffId })
      await publishNotificationEvent({ userId: request.userId, title: 'Account Request Rejected', message: `Your ${request.accountType} account request was not approved.`, type: 'account_rejected' })
      res.status(200).json({ success: true, message: 'Request rejected' })
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action' })
    }

  } catch (err) {
    if (err.message && err.message.includes('pending')) return res.status(400).json({ success: false, message: err.message })
    next(err)
  }
}

module.exports = { getClients, getAccountByNumber, deposit, withdraw, getRequests, processRequest }
