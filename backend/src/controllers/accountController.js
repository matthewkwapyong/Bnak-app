const { Account, SavingsAccount, CurrentAccount } = require('../models')
const { query } = require('../db/pool')
const {
    publishAccountStatusEvent,
    publishNotificationEvent,
    publishAuditEvent,
} = require('../kafka/producer')

// ─── USER: GET OWN ACCOUNTS ───────────────────────────────────────────────────

async function getMyAccounts(req, res, next) {
    try {
        const userId = req.user.sub

        const result = await query(
            `SELECT * FROM accounts
       WHERE user_id = :userId
       ORDER BY created_at DESC`,
            { userId }
        )
        console.log(result.rows)

        const accounts = result.rows.map(row => {
            const account = row.TYPE === 'savings'
                ? new SavingsAccount(row)
                : new CurrentAccount(row)
            return account.toJSON()
        })

        return res.status(200).json({
            success: true,
            data: accounts,
        })

    } catch (err) {
        next(err)
    }
}

// ─── USER + ADMIN: GET SINGLE ACCOUNT ────────────────────────────────────────

async function getAccountById(req, res, next) {
    try {
        const { id } = req.params
        const userId = req.user.sub

        const result = await query(
            `SELECT * FROM accounts WHERE id = :id`,
            { id }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Account not found' })
        }

        const row = result.rows[0]

        // non-admin users can only view their own accounts
        if (row.USER_ID !== userId) {
            return res.status(403).json({ success: false, message: 'Access denied' })
        }

        const account = row.type === 'savings'
            ? new SavingsAccount(row)
            : new CurrentAccount(row)

        return res.status(200).json({
            success: true,
            data: account.toJSON(),
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: GET ALL ACCOUNTS ──────────────────────────────────────────────────

async function getAllAccounts(req, res, next) {
    try {
        // optional filters via query params
        // e.g. ?type=savings&status=approved
        const { type, status } = req.query

        let sql = `
      SELECT
        a.*,
        u.first_name || ' ' || u.last_name AS user_name,
        u.email AS user_email
      FROM accounts a
      JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `
        const params = {}

        if (type && ['savings', 'current'].includes(type)) {
            sql += ` AND a.type = :type`
            params.type = type
        }

        if (status && ['pending', 'approved', 'rejected', 'disabled'].includes(status)) {
            sql += ` AND a.status = :status`
            params.status = status
        }

        sql += ` ORDER BY a.created_at DESC`

        const result = await query(sql, params)

        const accounts = result.rows.map(row => {
            const account = row.TYPE === 'savings'
                ? new SavingsAccount(row)
                : new CurrentAccount(row)

            return {
                ...account.toJSON(),
                user: {
                    name: row.USER_NAME,
                    email: row.USER_EMAIL,
                },
            }
        })

        return res.status(200).json({
            success: true,
            data: accounts,
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: DISABLE ACCOUNT ───────────────────────────────────────────────────

async function disableAccount(req, res, next) {
    try {
        const { id } = req.params
        const adminId = req.user.userId

        // 1. fetch account
        const result = await query(
            `SELECT * FROM accounts WHERE id = :id`,
            { id }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Account not found' })
        }

        const row = result.rows[0]

        // 2. check it isn't already disabled
        if (row.STATUS === 'disabled') {
            return res.status(400).json({ success: false, message: 'Account is already disabled' })
        }

        // 3. update status in DB
        await query(
            `UPDATE accounts SET status = 'rejected' WHERE id = :id`,
            { id }
        )

        // 4. publish account status event → accountConsumer will invalidate sessions
        await publishAccountStatusEvent({
            accountId: id,
            userId: row.USER_ID,
            status: 'disabled',
            changedBy: adminId,
        })

        // 5. notify user
        await publishNotificationEvent({
            userId: row.USER_ID,
            title: 'Account Disabled',
            message: `Your ${row.TYPE} account (${row.ACCOUNT_NUMBER}) has been disabled. Contact support for more information.`,
            type: 'account_disabled',
        })

        // 6. audit log
        await publishAuditEvent({
            userId: adminId,
            action: 'ACCOUNT_DISABLED',
            entity: 'accounts',
            entityId: id,
            metadata: { accountNumber: row.ACCOUNT_NUMBER, targetUserId: row.USER_ID },
            ipAddress: req.ip,
        })

        return res.status(200).json({
            success: true,
            message: 'Account disabled successfully',
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: ENABLE ACCOUNT ────────────────────────────────────────────────────

async function enableAccount(req, res, next) {
    try {
        const { id } = req.params
        const adminId = req.user.userId

        // 1. fetch account
        const result = await query(
            `SELECT * FROM accounts WHERE id = :id`,
            { id }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Account not found' })
        }

        const row = result.rows[0]

        // 2. check it is actually disabled
        if (row.STATUS !== 'rejected') {
            return res.status(400).json({ success: false, message: 'Account is not disabled' })
        }

        // 3. update status back to approved
        await query(
            `UPDATE accounts SET status = 'approved' WHERE id = :id`,
            { id }
        )

        // 4. publish status event
        await publishAccountStatusEvent({
            accountId: id,
            userId: row.USER_ID,
            status: 'enabled',
            changedBy: adminId,
        })

        // 5. notify user
        await publishNotificationEvent({
            userId: row.USER_ID,
            title: 'Account Enabled',
            message: `Your ${row.TYPE} account (${row.ACCOUNT_NUMBER}) has been re-enabled. You can now access your account.`,
            type: 'account_enabled',
        })

        // 6. audit log
        await publishAuditEvent({
            userId: adminId,
            action: 'ACCOUNT_ENABLED',
            entity: 'accounts',
            entityId: id,
            metadata: { accountNumber: row.ACCOUNT_NUMBER, targetUserId: row.USER_ID },
            ipAddress: req.ip,
        })

        return res.status(200).json({
            success: true,
            message: 'Account enabled successfully',
        })

    } catch (err) {
        next(err)
    }
}

// ─── USER: LOOKUP ACCOUNT BY NUMBER ──────────────────────────────────────────

async function lookupAccountByNumber(req, res, next) {
    try {
        const { accountNumber } = req.params

        const result = await query(
            `SELECT a.id, u.first_name || ' ' || u.last_name as name 
             FROM accounts a 
             JOIN users u ON a.user_id = u.id 
             WHERE a.account_number = :accountNumber AND a.status = 'approved'`,
            { accountNumber }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Account not found or inactive' })
        }

        return res.status(200).json({
            success: true,
            data: {
                accountId: result.rows[0].ID,
                name: result.rows[0].NAME
            }
        })

    } catch (err) {
        next(err)
    }
}

module.exports = {
    getMyAccounts,
    getAccountById,
    getAllAccounts,
    disableAccount,
    enableAccount,
    lookupAccountByNumber,
}