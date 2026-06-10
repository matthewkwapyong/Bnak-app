const { SavingsAccount, CurrentAccount, User } = require('../models')
const { query } = require('../db/pool')
const {
  publishTransactionEvent,
  publishNotificationEvent,
  publishAuditEvent,
} = require('../kafka/producer')

// ─── HELPER: FETCH AND BUILD ACCOUNT ─────────────────────────────────────────

async function fetchAccount(accountId) {
  const result = await query(
    `SELECT * FROM accounts WHERE id = :accountId`,
    { accountId }
  )

  if (result.rows.length === 0) throw new Error('Account not found')

  const row = result.rows[0]

  if (row.STATUS === 'disabled') throw new Error('Account is disabled')
  if (row.STATUS !== 'approved') throw new Error('Account is not active')

  return row.TYPE === 'savings'
    ? new SavingsAccount(row)
    : new CurrentAccount(row)
}

// ─── ADMIN: DEPOSIT ───────────────────────────────────────────────────────────

async function deposit(req, res, next) {
  try {
    const { accountId, amount } = req.body
    const adminId = req.user.userId

    // 1. validate
    if (!accountId || !amount) {
      return res.status(400).json({ success: false, message: 'accountId and amount are required' })
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' })
    }

    // 2. fetch account — model enforces status checks
    const account = await fetchAccount(accountId)

    await query(
      `BEGIN proc_deposit(:accountId, :amount, :initiatedBy); END;`,
      {
        accountId,
        amount,
        initiatedBy: adminId,
      }
    )


    // // 3. publish transaction event → transactionConsumer handles balance update
    // await publishTransactionEvent({
    //   type: 'deposit',
    //   accountId,
    //   amount,
    //   initiatedBy: adminId,
    // })

    // 4. notify user
    await publishNotificationEvent({
      userId: account.userId,
      title: 'Deposit Successful',
      message: `A deposit of ₦${amount.toLocaleString()} has been made to your ${account.type} account (${account.accountNumber}).`,
      type: 'deposit',
    })

    // 5. audit log
    await publishAuditEvent({
      userId: adminId,
      action: 'DEPOSIT',
      entity: 'accounts',
      entityId: accountId,
      metadata: { amount, accountNumber: account.accountNumber, targetUserId: account.userId },
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: `Deposit of ₦${amount.toLocaleString()} initiated successfully`,
    })

  } catch (err) {
    if (['Account not found', 'Account is disabled', 'Account is not active'].includes(err.message)) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

// ─── ADMIN: WITHDRAW ──────────────────────────────────────────────────────────

async function withdraw(req, res, next) {
  try {
    const { accountId, amount } = req.body
    const adminId = req.user.userId

    // 1. validate
    if (!accountId || !amount) {
      return res.status(400).json({ success: false, message: 'accountId and amount are required' })
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' })
    }

    const account = await fetchAccount(accountId)
    account.withdraw(amount)

    await query(
      `BEGIN proc_withdraw(:accountId, :amount, :initiatedBy); END;`,
      {
        accountId,
        amount,
        initiatedBy: adminId,
      }
    )


    // // 3. publish transaction event
    // await publishTransactionEvent({
    //   type: 'withdrawal',
    //   accountId,
    //   amount,
    //   initiatedBy: adminId,
    // })

    // 4. notify user
    await publishNotificationEvent({
      userId: account.userId,
      title: 'Withdrawal Processed',
      message: `A withdrawal of ₦${amount.toLocaleString()} has been made from your ${account.type} account (${account.accountNumber}).`,
      type: 'withdrawal',
    })

    // 5. audit log
    await publishAuditEvent({
      userId: adminId,
      action: 'WITHDRAWAL',
      entity: 'accounts',
      entityId: accountId,
      metadata: { amount, accountNumber: account.accountNumber, targetUserId: account.userId },
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: `Withdrawal of ₦${amount.toLocaleString()} initiated successfully`,
    })

  } catch (err) {
    if ([
      'Account not found',
      'Account is disabled',
      'Account is not active',
      'Insufficient funds. Savings account must maintain a minimum balance of ₦1000',
      'Overdraft limit of ₦50000 exceeded',
      'Withdrawal amount must be positive',
    ].includes(err.message)) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

// ─── USER: TRANSFER ───────────────────────────────────────────────────────────

async function transfer(req, res, next) {
  try {
    // const { fromAccountId, toAccountId, amount } = req.body
    const { fromAccountNumber, toAccountNumber, amount, pin } = req.body
    const userId = req.user.sub

    // 1. validate inputs
    if (!fromAccountNumber || !toAccountNumber || !amount || !pin) {
      return res.status(400).json({
        success: false,
        message: 'fromAccountNumber, toAccountNumber and amount are required',
      })
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' })
    }

    if (fromAccountNumber === toAccountNumber) {
      return res.status(400).json({ success: false, message: 'Cannot transfer to the same account' })
    }

    // 2. verify user PIN first — before touching any account
    const userResult = await query(
      `SELECT * FROM users WHERE id = :userId`,
      { userId }
    )
    const user = new User(userResult.rows[0])
    if (!user.hasPin()) {
      return res.status(400).json({
        success: false,
        message: 'No transaction PIN set. Please set a PIN before transferring.',
      })
    }

    const pinMatch = await User.verifyPin(pin, user.getPinHash())
    if (!pinMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect transaction PIN' })
    }

    const fromResult = await query(
      `SELECT * FROM accounts WHERE account_number = :accountNumber`,
      { accountNumber: fromAccountNumber }
    )

    if (fromResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Source account not found' })
    }

    if (fromResult.rows[0].USER_ID !== userId) {
      return res.status(403).json({ success: false, message: 'You do not own this account' })
    }

    const fromAccount = fromResult.rows[0].TYPE === 'savings'
      ? new SavingsAccount(fromResult.rows[0])
      : new CurrentAccount(fromResult.rows[0])

    if (fromAccount.isDisabled()) {
      return res.status(400).json({ success: false, message: 'Source account is disabled' })
    }

    fromAccount.withdraw(amount)   // throws if insufficient funds / overdraft exceeded

    // 4. verify destination account exists and is active
    const toResult = await query(
      `SELECT * FROM accounts WHERE account_number = :accountNumber`,
      { accountNumber: toAccountNumber }
    )

    if (toResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Destination account not found' })
    }

    if (toResult.rows[0].STATUS !== 'approved') {
      return res.status(400).json({ success: false, message: 'Destination account is not active' })
    }

    await query(
      `BEGIN proc_transfer(:fromAccountId, :toAccountId, :amount, :initiatedBy); END;`,
      {
        fromAccountId: fromResult.rows[0].ID,
        toAccountId: toResult.rows[0].ID,
        amount,
        initiatedBy: userId,
      }
    )


    // // 5. publish transaction event → transactionConsumer handles both balance updates
    // await publishTransactionEvent({
    //   type: 'transfer',
    //   accountId: fromResult.rows[0].ID,
    //   amount,
    //   referenceAccountId: toResult.rows[0].ID,
    //   initiatedBy: userId,
    // })

    // 6. notify sender
    await publishNotificationEvent({
      userId: userId,
      title: 'Transfer Successful',
      message: `You have successfully transferred ₦${amount.toLocaleString()} from account ${fromAccount.accountNumber}.`,
      type: 'transfer_sent',
    })

    // 7. notify receiver
    await publishNotificationEvent({
      userId: toResult.rows[0].USER_ID,
      title: 'Funds Received',
      message: `You have received ₦${amount.toLocaleString()} into your account (${toResult.rows[0].ACCOUNT_NUMBER}).`,
      type: 'transfer_received',
    })

    // 8. audit log
    await publishAuditEvent({
      userId,
      action: 'TRANSFER',
      entity: 'accounts',
      entityId: fromAccount.id,
      metadata: {
        amount,
        fromAccountNumber: fromAccount.accountNumber,
        toAccountNumber: toResult.rows[0].ACCOUNT_NUMBER,
        toUserId: toResult.rows[0].USER_ID,
      },
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: `Transfer of ₦${amount.toLocaleString()} initiated successfully`,
    })

  } catch (err) {
    if ([
      'Insufficient funds. Savings account must maintain a minimum balance of ₦1000',
      'Overdraft limit of ₦50000 exceeded',
      'Withdrawal amount must be positive',
    ].includes(err.message)) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

// ─── USER + ADMIN: TRANSACTION HISTORY ───────────────────────────────────────

async function getHistory(req, res, next) {
  try {
    const { accountId } = req.user.sub
    const userId = req.user.sub

    // filter options via query params
    // e.g. ?type=transfer&from=2024-01-01&to=2024-12-31&limit=20&offset=0
    const { type, from, to, limit = 20, offset = 0 } = req.query

    // 1. verify account exists
    const accountResult = await query(
      `SELECT * FROM accounts WHERE user_id = :userId`,
      { userId }
    )

    if (accountResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found' })
    }

    // // 2. non-admin can only view their own account history
    // if (role !== 'admin' && accountResult.rows[0].USER_ID !== userId) {
    //   return res.status(403).json({ success: false, message: 'Access denied' })
    // }

    let sql = `
      SELECT
        t.id,
        t.type,
        t.amount,
        sender.first_name || ' ' || sender.last_name AS from_name,
        from_acc.account_number AS from_account,
        receiver.first_name || ' ' || receiver.last_name AS to_name,
        to_acc.account_number AS to_account,
        t.timestamp
        FROM transactions t
        JOIN accounts from_acc
           ON t.account_id = from_acc.id
        JOIN users sender
           ON from_acc.user_id = sender.id

        LEFT JOIN accounts to_acc
           ON t.reference_account_id = to_acc.id

        LEFT JOIN users receiver
           ON to_acc.user_id = receiver.id

        WHERE
          (
            from_acc.user_id = :user_id
            OR to_acc.user_id = :user_id
          )
      `;

    // 3. build query with filters
    // let sql = `
    //   SELECT
    //     t.*,
    //     u.first_name || ' ' || u.last_name as initiated_by_name 
    //   FROM transactions t
    //   LEFT JOIN users u ON t.initiated_by = u.id
    //   WHERE t.account_id = :accountId
    // `
    const params = { user_id: userId }
    if (type && ['deposit', 'withdrawal', 'transfer'].includes(type)) {
      sql += ` AND t.type = :type`
      params.type = type
    }

    if (from) {
      sql += ` AND t.timestamp >= :from`
      params.from = new Date(from)
    }

    if (to) {
      sql += ` AND t.timestamp <= :to`
      params.to = new Date(to)
    }

    sql += ` ORDER BY t.timestamp DESC`
    sql += ` OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`
    params.offset = parseInt(offset)
    params.limit = parseInt(limit)
    const result = await query(sql, params)

    // 4. get total count for pagination
    let countSql = `
      SELECT COUNT(*) AS total
      FROM transactions
      WHERE account_id = :accountId
    `
    const countParams = { accountId }

    if (type) { countSql += ` AND type = :type`; countParams.type = type }
    if (from) { countSql += ` AND timestamp >= :from`; countParams.from = new Date(from) }
    if (to) { countSql += ` AND timestamp <= :to`; countParams.to = new Date(to) }

    const countResult = await query(countSql, countParams)
    const total = countResult.rows[0].TOTAL

    return res.status(200).json({
      success: true,
      data: {
        transactions: result.rows,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: parseInt(offset) + parseInt(limit) < total,
        },
      },
    })

  } catch (err) {
    console.error(err)
    next(err)
  }
}

module.exports = { deposit, withdraw, transfer, getHistory }