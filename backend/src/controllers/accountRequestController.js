const { AccountRequest, Account, SavingsAccount, CurrentAccount } = require('../models')
const { query } = require('../db/pool')
const oracledb = require('oracledb')

const {
    publishAccountRequestEvent,
    publishNotificationEvent,
    publishAuditEvent,
} = require('../kafka/producer')

// ─── USER: SUBMIT REQUEST ─────────────────────────────────────────────────────

async function submitRequest(req, res, next) {

    try {
        const { accountType } = req.body
        const userId = req.user.sub

        // 1. validate account type
        if (!accountType || !['savings', 'current'].includes(accountType)) {
            return res.status(400).json({
                success: false,
                message: 'Account type must be savings or current',
            })
        }

        // 2. check user doesn't already have a pending request for same type
        const existing = await query(
            `SELECT id FROM account_requests
       WHERE user_id = :userId
       AND account_type = :accountType
       AND status = 'pending'`,
            { userId, accountType }
        )

        if (existing.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: `You already have a pending ${accountType} account request`,
            })
        }

        // 3. insert request
        await query(
            `INSERT INTO account_requests (user_id, account_type)
       VALUES (:userId, :accountType)`,
            { userId, accountType }
        )

        // 4. fetch the inserted request back
        const result = await query(
            `SELECT * FROM account_requests
       WHERE user_id = :userId
       AND account_type = :accountType
       AND status = 'pending'
       ORDER BY created_at DESC
       FETCH FIRST 1 ROW ONLY`,
            { userId, accountType }
        )

        const request = new AccountRequest(result.rows[0])

        // 5. publish audit event
        await publishAuditEvent({
            userId,
            action: 'ACCOUNT_REQUEST_SUBMITTED',
            entity: 'account_requests',
            entityId: request.id,
            metadata: { accountType },
            ipAddress: req.ip,
        })

        return res.status(201).json({
            success: true,
            message: 'Account request submitted successfully',
            data: request.toJSON(),
        })

    } catch (err) {
        next(err)
    }
}

// ─── USER: VIEW OWN REQUESTS ──────────────────────────────────────────────────

async function getMyRequests(req, res, next) {
    try {
        const userId = req.user.userId

        const result = await query(
            `SELECT * FROM account_requests
       WHERE user_id = :userId
       ORDER BY created_at DESC`,
            { userId }
        )

        const requests = result.rows.map(row => new AccountRequest(row).toJSON())

        return res.status(200).json({
            success: true,
            data: requests,
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: VIEW ALL REQUESTS ─────────────────────────────────────────────────

async function getAllRequests(req, res, next) {
    try {
        // optional filter by status via query param e.g. ?status=pending
        const { status } = req.query

        let sql = `
      SELECT 
        ar.*,
        u.first_name || ' ' || u.last_name AS user_name,
        u.email  AS user_email,
        ua.phone_number,
        ua.date_of_birth,
        ua.address,
        ua.bvn,
        u.id
      FROM account_requests ar
      JOIN users u ON ar.user_id = u.id
      JOIN users_additional ua on u.id = ua.user_id
    `
        const params = {}
        const conditions = []

        if (status && ['pending', 'approved', 'rejected'].includes(status)) {
            conditions.push(`ar.status = :status`)
            params.status = status
        }

        if (['manager', 'staff'].includes(req.user.role)) {
            conditions.push(`u.branch_id = :branchId`)
            params.branchId = req.user.branchId
        }

        if (conditions.length > 0) {
            sql += ` WHERE ` + conditions.join(' AND ')
        }

        sql += ` ORDER BY ar.created_at DESC`
        console.log(sql)

        const result = await query(sql, params)

        // shape the response to include user info alongside request
        console.log(result.rows)
        const requests = result.rows.map(row => ({
            ...new AccountRequest(row).toJSON(),
            user: {
                name: row.USER_NAME,
                email: row.USER_EMAIL,
                id: row.user_id,
                phone_number: row.PHONE_NUMBER,
                dob: row.DATE_OF_BIRTH,
                address: row.ADDRESS,
                bvn: row.BVN,
            },
        }))

        return res.status(200).json({
            success: true,
            data: requests,
        })

    } catch (err) {
        console.error(err)
        next(err)
    }
}

// ─── ADMIN: APPROVE REQUEST ───────────────────────────────────────────────────

async function approveRequest(req, res, next) {
    try {
        const { id } = req.params
        const adminId = req.user.sub

        // 1. fetch the request
        const result = await query(
            `SELECT * FROM account_requests WHERE id = :id`,
            { id }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Request not found' })
        }

        // 2. instantiate and run approve() — model enforces pending check
        const request = new AccountRequest(result.rows[0])
        request.approve(adminId)   // throws if not pending

        // 3. generate unique account number
        let accountNumber
        let isUnique = false

        while (!isUnique) {
            accountNumber = Account.generateAccountNumber()
            const check = await query(
                `SELECT id FROM accounts WHERE account_number = :accountNumber`,
                { accountNumber }
            )
            isUnique = check.rows.length === 0
        }

        // 4. create the actual bank account
        await query(
            `INSERT INTO accounts (user_id, type, balance, account_number, status)
       VALUES (:userId, :accountType, 0, :accountNumber, 'approved')`,
            {
                userId: request.userId,
                accountType: request.accountType,
                accountNumber,
            }
        )

        // 5. update the request status in DB
        await query(
            `UPDATE account_requests
       SET status = 'approved', reviewed_by = :adminId, reviewed_at = SYSTIMESTAMP
       WHERE id = :id`,
            { adminId, id }
        )

        // 6. publish request event to Kafka
        await publishAccountRequestEvent({
            requestId: request.id,
            userId: request.userId,
            status: 'approved',
            accountType: request.accountType,
            reviewedBy: adminId,
        })

        // 7. notify the user
        await publishNotificationEvent({
            userId: request.userId,
            title: 'Account Request Approved',
            message: `Your ${request.accountType} account has been approved. Account number: ${accountNumber}`,
            type: 'account_approved',
        })

        // 8. audit log
        await publishAuditEvent({
            userId: adminId,
            action: 'ACCOUNT_REQUEST_APPROVED',
            entity: 'account_requests',
            entityId: id,
            metadata: { accountNumber, accountType: request.accountType, targetUserId: request.userId },
            ipAddress: req.ip,
        })

        return res.status(200).json({
            success: true,
            message: 'Account request approved and account created',
            data: { accountNumber },
        })

    } catch (err) {
        console.error(err)
        // model threw because request wasn't pending
        if (err.message.includes('pending')) {
            return res.status(400).json({ success: false, message: err.message })
        }
        next(err)
    }
}

// ─── ADMIN: REJECT REQUEST ────────────────────────────────────────────────────

async function rejectRequest(req, res, next) {
    try {
        const { id } = req.params
        const adminId = req.user.sub

        // 1. fetch the request
        const result = await query(
            `SELECT * FROM account_requests WHERE id = :id`,
            { id }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Request not found' })
        }

        // 2. instantiate and reject via model
        const request = new AccountRequest(result.rows[0])
        request.reject(adminId)   // throws if not pending

        // 3. update DB
        await query(
            `UPDATE account_requests
       SET status = 'rejected', reviewed_by = :adminId, reviewed_at = SYSTIMESTAMP
       WHERE id = :id`,
            { adminId, id }
        )

        // 4. publish request event
        await publishAccountRequestEvent({
            requestId: request.id,
            userId: request.userId,
            status: 'rejected',
            accountType: request.accountType,
            reviewedBy: adminId,
        })

        // 5. notify user
        await publishNotificationEvent({
            userId: request.userId,
            title: 'Account Request Rejected',
            message: `Your ${request.accountType} account request was not approved. Please visit a branch for more information.`,
            type: 'account_rejected',
        })

        // 6. audit log
        await publishAuditEvent({
            userId: adminId,
            action: 'ACCOUNT_REQUEST_REJECTED',
            entity: 'account_requests',
            entityId: id,
            metadata: { accountType: request.accountType, targetUserId: request.userId },
            ipAddress: req.ip,
        })

        return res.status(200).json({
            success: true,
            message: 'Account request rejected',
        })

    } catch (err) {
        if (err.message.includes('pending')) {
            return res.status(400).json({ success: false, message: err.message })
        }
        next(err)
    }
}

module.exports = {
    submitRequest,
    getMyRequests,
    getAllRequests,
    approveRequest,
    rejectRequest,
}