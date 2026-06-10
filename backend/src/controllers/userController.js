const { User } = require('../models')
const { query } = require('../db/pool')

// ─── GET CURRENT LOGGED IN USER ───────────────────────────────────────────────

async function getMe(req, res, next) {
    try {
        const userId = req.user.sub

        const result = await query(
            `SELECT u.id, u.first_name,u.last_name, u.email, u.role, u.is_active, u.created_at, 
       ua.bvn, ua.address, ua.phone_number, ua.date_of_birth
       FROM users u
       LEFT JOIN users_additional ua ON u.id = ua.user_id
       WHERE u.id = :userId`,
            { userId }
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }
        let row = result.rows[0]
        const user = new User({
            ...row,
            additional: {
                bvn: row.bvn,
                address: row.address,
                phone_number: row.phone_number,
                date_of_birth: row.date_of_birth,
            }
        }
        )

        // 2. fetch their accounts (approved only — these are active bank accounts)
        const accountsResult = await query(
            `SELECT id, type, balance, account_number, status, created_at
       FROM accounts
       WHERE user_id = :userId
       ORDER BY created_at DESC`,
            { userId }
        )

        // 3. fetch their account requests (so they can see pending/rejected too)
        const requestsResult = await query(
            `SELECT id, account_type, status, reviewed_at, created_at
       FROM account_requests
       WHERE user_id = :userId
       ORDER BY created_at DESC`,
            { userId }
        )



        return res.status(200).json({
            success: true,
            data: {
                ...user.toJSON(),
                accounts: accountsResult.rows,
                requests: requestsResult.rows
            },
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: GET ALL USERS ─────────────────────────────────────────────────────

async function getAllUsers(req, res, next) {
    try {
        const result = await query(
            `SELECT id, first_name, last_name, email, role, is_active, created_at
            FROM users
            WHERE role = 'user'
            ORDER BY created_at DESC`
        )

        const users = result.rows.map(row => new User(row).toJSON())

        return res.status(200).json({
            success: true,
            data: users,
        })

    } catch (err) {
        next(err)
    }
}

// ─── ADMIN: GET SINGLE USER + THEIR ACCOUNTS ─────────────────────────────────

async function getUserById(req, res, next) {
    try {
        const { id } = req.params

        // fetch user
        const userResult = await query(
            `SELECT id, first_name, last_name, email, role, is_active, created_at
       FROM users WHERE id = :id`,
            { id }
        )

        if (userResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        const user = new User(userResult.rows[0])

        // fetch their accounts
        const accountsResult = await query(
            `SELECT id, type, balance, account_number, status, created_at
       FROM accounts WHERE user_id = :id
       ORDER BY created_at DESC`,
            { id }
        )

        return res.status(200).json({
            success: true,
            data: {
                ...user.toJSON(),
                accounts: accountsResult.rows,
            },
        })

    } catch (err) {
        next(err)
    }
}

module.exports = { getMe, getAllUsers, getUserById }