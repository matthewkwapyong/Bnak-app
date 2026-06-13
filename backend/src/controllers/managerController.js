const { query } = require('../db/pool')
const { User, AccountRequest, Account } = require('../models')
const { publishAccountRequestEvent, publishNotificationEvent, publishAuditEvent } = require('../kafka/producer')
const oracledb = require('oracledb')

// Helper to fetch the manager's branch ID
async function getManagerBranchId(managerId) {
  const result = await query(`SELECT branch_id FROM users WHERE id = :managerId`, { managerId })
  if (result.rows.length === 0) throw new Error('Manager not found')
  if (!result.rows[0].BRANCH_ID) throw new Error('Manager is not assigned to a branch')
  return result.rows[0].BRANCH_ID
}

async function createStaff(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
    const { firstName, lastName, email, password } = req.body
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' })
    }

    const passwordHash = await User.hashPassword(password)
    const result = await query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, branch_id)
       VALUES (:first_name, :last_name, :email, :password_hash, 'staff', :branch_id)
       RETURNING id INTO :id`,
      {
        first_name: firstName, last_name: lastName, email, password_hash: passwordHash, branch_id: branchId,
        id: { type: oracledb.STRING, dir: oracledb.BIND_OUT }
      }
    )
    res.status(201).json({ success: true, message: 'Staff created successfully', data: { id: result.outBinds.id[0] } })
  } catch (err) {
    if (err.message.includes('unique constraint')) return res.status(400).json({ success: false, message: 'Email already exists' })
    next(err)
  }
}

async function getStaff(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
    const result = await query(`
      SELECT id, first_name, last_name, email, is_active, created_at 
      FROM users 
      WHERE role = 'staff' AND branch_id = :branchId
      ORDER BY created_at DESC
    `, { branchId })
    res.status(200).json({ success: true, data: result.rows })
  } catch (err) {
    next(err)
  }
}

async function toggleStaffStatus(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
    const { id, action } = req.params
    const isActive = action === 'enable' ? 1 : 0
    
    // Ensure the staff belongs to this manager's branch
    const staffCheck = await query(`SELECT id FROM users WHERE id = :id AND role = 'staff' AND branch_id = :branchId`, { id, branchId })
    if (staffCheck.rows.length === 0) return res.status(404).json({ success: false, message: 'Staff not found in your branch' })

    await query(`UPDATE users SET is_active = :isActive WHERE id = :id`, { isActive, id })
    res.status(200).json({ success: true, message: `Staff ${action}d successfully` })
  } catch (err) {
    next(err)
  }
}

async function getClients(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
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

async function getAccounts(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
    const result = await query(`
      SELECT a.id, a.user_id, a.type, a.balance, a.account_number, a.status, a.created_at,
             u.first_name || ' ' || u.last_name AS user_name
      FROM accounts a
      JOIN users u ON a.user_id = u.id
      WHERE u.branch_id = :branchId
      ORDER BY a.created_at DESC
    `, { branchId })
    res.status(200).json({ success: true, data: result.rows })
  } catch (err) {
    next(err)
  }
}

async function getRequests(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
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
    const branchId = await getManagerBranchId(req.user.sub)
    const { id, action } = req.params
    const managerId = req.user.sub

    const result = await query(`
      SELECT ar.* FROM account_requests ar
      JOIN users u ON ar.user_id = u.id
      WHERE ar.id = :id AND u.branch_id = :branchId
    `, { id, branchId })

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found in your branch' })

    const request = new AccountRequest(result.rows[0])

    if (action === 'approve') {
      request.approve(managerId)
      let accountNumber
      let isUnique = false
      while (!isUnique) {
        accountNumber = Account.generateAccountNumber()
        const check = await query(`SELECT id FROM accounts WHERE account_number = :accountNumber`, { accountNumber })
        isUnique = check.rows.length === 0
      }

      await query(`INSERT INTO accounts (user_id, type, balance, account_number, status) VALUES (:userId, :accountType, 0, :accountNumber, 'approved')`,
        { userId: request.userId, accountType: request.accountType, accountNumber })
      await query(`UPDATE account_requests SET status = 'approved', reviewed_by = :managerId, reviewed_at = SYSTIMESTAMP WHERE id = :id`,
        { managerId, id })

      await publishAccountRequestEvent({ requestId: request.id, userId: request.userId, status: 'approved', accountType: request.accountType, reviewedBy: managerId })
      await publishNotificationEvent({ userId: request.userId, title: 'Account Request Approved', message: `Your ${request.accountType} account has been approved. Account number: ${accountNumber}`, type: 'account_approved' })
      res.status(200).json({ success: true, message: 'Request approved', data: { accountNumber } })
    } else if (action === 'reject') {
      request.reject(managerId)
      await query(`UPDATE account_requests SET status = 'rejected', reviewed_by = :managerId, reviewed_at = SYSTIMESTAMP WHERE id = :id`, { managerId, id })
      await publishAccountRequestEvent({ requestId: request.id, userId: request.userId, status: 'rejected', accountType: request.accountType, reviewedBy: managerId })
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

async function getAnalytics(req, res, next) {
  try {
    const branchId = await getManagerBranchId(req.user.sub)
    const statsRes = await query(`
      SELECT 
        SUM(CASE WHEN role = 'staff' THEN 1 ELSE 0 END) as TOTAL_STAFF,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as TOTAL_CLIENTS
      FROM users WHERE branch_id = :branchId
    `, { branchId })

    const accountRes = await query(`
      SELECT COUNT(a.id) as TOTAL_ACCOUNTS
      FROM accounts a JOIN users u ON a.user_id = u.id
      WHERE u.branch_id = :branchId
    `, { branchId })

    const reqRes = await query(`
      SELECT COUNT(ar.id) as PENDING_REQUESTS
      FROM account_requests ar JOIN users u ON ar.user_id = u.id
      WHERE u.branch_id = :branchId AND ar.status = 'pending'
    `, { branchId })

    res.status(200).json({
      success: true,
      data: {
        total_staff: statsRes.rows[0]?.TOTAL_STAFF || 0,
        total_clients: statsRes.rows[0]?.TOTAL_CLIENTS || 0,
        total_accounts: accountRes.rows[0]?.TOTAL_ACCOUNTS || 0,
        pending_requests: reqRes.rows[0]?.PENDING_REQUESTS || 0
      }
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  createStaff, getStaff, toggleStaffStatus,
  getClients, getAccounts, getRequests, processRequest, getAnalytics
}
