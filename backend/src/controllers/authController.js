let { User } = require("../models")
let jwt = require("jsonwebtoken")
let bcrypt = require("bcryptjs")
const oracledb = require('oracledb')
const db = require("../db/pool");
const { generateAccessToken, generateRefreshToken, issue_refresh_token } = require("../middleware/auth")
const query = db.query;


async function register(req, res, next) {
    let connection;

    try {
        let { email, password, firstName, lastName, phoneNumber, address, bvn, dob, branchId } = req.body
        console.log(req.body)
        if (!email || !password || !firstName || !lastName || !phoneNumber || !address || !bvn || !dob || !branchId) {
            return res.status(400).json({ success: false, message: 'All fields are required' })
        }

        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' })
        }

        if (bvn.length < 10) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' })
        }
        if (phoneNumber.length < 10) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' })
        }

        connection = await oracledb.getConnection();
        
        const branchCheck = await connection.execute(
            `SELECT id FROM branches WHERE id = :branchId AND is_active = 1`,
            { branchId }
        );
        if (branchCheck.rows.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid branch selected' });
        }

        const existing = await connection.execute(
            `SELECT u.id FROM users u 
                LEFT JOIN users_additional ua ON u.id = ua.user_id 
                WHERE u.email = :email OR ua.bvn = :bvn`,
            { email, bvn }
        );
        // const existing = await connection.execute(`SELECT id FROM users WHERE email = :email OR bvn = :bvn`, { email, bvn }, {
        //     outFormat: oracledb.OUT_FORMAT_OBJECT,
        // })

        if (existing.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'Email or BVN already exists' })
        }

        const passwordHash = await User.hashPassword(password)

        const result = await connection.execute(
                `INSERT INTO users (first_name, last_name, email, password_hash, role, branch_id)
                VALUES (:first_name, :last_name, :email, :passwordHash, 'user', :branchId) 
                RETURNING id INTO :id
                `,
                {
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    passwordHash: passwordHash,
                    branchId: branchId,
                    id: { type: oracledb.STRING, dir: oracledb.BIND_OUT }
                }
            )
        const user_id = result.outBinds.id[0]
        await connection.execute(
            `INSERT INTO users_additional (user_id, bvn, address, phone_number, date_of_birth)
            VALUES (:user_id, :bvn, :address, :phone_number, TO_DATE(:date_of_birth, 'YYYY-MM-DD'))`,
            {
                user_id,
                bvn,
                address,
                phone_number: phoneNumber,
                date_of_birth: dob,
            }
        )
        let refreshToken = await issue_refresh_token(user_id, connection)
        let accessToken = generateAccessToken(user_id, 'user', branchId)

        // // 5. publish audit event to Kafka
        // await publishAuditEvent({
        //     userId,
        //     action: 'USER_REGISTERED',
        //     entity: 'users',
        //     entityId: userId,
        //     metadata: { email, firstName, lastName },
        //     ipAddress: req.ip,
        // })
        await connection.commit();

        res.status(201).json({
            accessToken,
            refreshToken: refreshToken.token
        })

    } catch (error) {
        console.error("error");
        console.error(error);
        if (connection) {
            await connection.rollback();
        }
    } finally {
        if (connection) await connection.close()
    }
}
async function login(req, res, next) {
    console.log("i was touched")
    let connection;

    try {
        connection = await oracledb.getConnection();
        const { email, password } = req.body

        // 1. validate
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' })
        }

        // 2. fetch user from DB
        const result = await connection.execute(
            `SELECT users.id, first_name, last_name, email, password_hash, role, is_active, branch_id
            FROM users 
            LEFT JOIN users_additional on users.id = users_additional.user_id
            WHERE email = :email`,
            { email },
            {
                fetchInfo: { PASSWORD_HASH: { type: oracledb.STRING } },
                outFormat: oracledb.OUT_FORMAT_OBJECT,
            }

        )
        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' })
        }
        console.log(result.rows)

        const row = result.rows[0];
        const user = new User({
            ...row,
            additional: {
                bvn: row.bvn,
                address: row.address,
                phone_number: row.phone_number,
                date_of_birth: row.date_of_birth,
            }
        })

        // if (!user.isActive) {
        //     return res.status(403).json({ success: false, message: 'Your account has been disabled. Contact support.' })
        // }
        const passwordMatch = await User.comparePassword(password, user.getPasswordHash())

        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' })
        }

        console.log("hello worldakdj")
        let refreshToken = await issue_refresh_token(user.id,connection)
        let accessToken = generateAccessToken(user.id, user.role, row.BRANCH_ID)
        
        console.log("hello worldakdj")

        // 8. publish audit event
        // await publishAuditEvent({
        //     userId: user.id,
        //     action: 'USER_LOGIN',
        //     entity: 'users',
        //     entityId: user.id,
        //     metadata: { email },
        //     ipAddress: req.ip,
        // })
        await connection.commit()
        // 9. return token + user info
        return res.status(200).json({
            success: true,
            tokens: {
                accessToken,
                refreshToken:refreshToken,
            },
            user: user.toJSON(),
        })

    } catch (err) {
        console.log(err)
        if (connection) await connection.close()
        next(err)
    }
}


// async function login(req, res) {

// }
async function logout(req, res, next) {
    try {
        const old_jti = req.tokenData.id
        const user_id = req.tokenData.sub

        // delete session from DB — invalidates the token
        await query(
            `DELETE FROM sessions WHERE id = :id AND user_id = :user_id`,
            { id: old_jti, user_id }
        )

        // // publish audit event
        // await publishAuditEvent({
        //   userId,
        //   action:   'USER_LOGOUT',
        //   entity:   'users',
        //   entityId: userId,
        //   metadata: {},
        //   ipAddress: req.ip,
        // })

        return res.status(200).json({ success: true, message: 'Logged out successfully' })

    } catch (err) {
        next(err)
    }
}

async function refresh(req, res) {
    let { sub, jti } = req.user;

    let connection;
    try {
        connection = await oracledb.getConnection();
        let result = await connection.execute(
            `SELECT id, revoked FROM sessions WHERE id = :id AND user_id = :user_id`,
            {
                id: jti,
                user_id: sub
            },
        )
        let row = result.rows[0];
        if (!row) res.status(400).json({ success: false, message: "Invalid session" })
        if (row.revoked) {
            await connection.execute(
                `DELETE FROM sessions WHERE user_id = :user_id`,
                {
                    user_id: sub
                }
            )
        }
        await connection.execute(
            "UPDATE sessions SET revoked = TRUE WHERE id=:id AND user_id = :user_id",
            {
                id: jti,
                user_id: sub
            }
        )
        let userResult = await connection.execute(
            `SELECT role, branch_id FROM users WHERE id = :user_id`,
            { user_id: sub }
        );
        let role = userResult.rows[0]?.ROLE || 'user';
        let branchId = userResult.rows[0]?.BRANCH_ID || null;

        let refreshToken = await issue_refresh_token(sub)
        let accessToken = generateAccessToken(sub, role, branchId)

        await connection.commit();

        res.json({
            accessToken,
            refreshToken
        })
    } catch (error) {
        console.error(error)
        if (connection) {
            await connection.rollback();
        }
    } finally {
        if (connection) await connection.close()
    }
}

module.exports = {
    register,
    login,
    logout,
    refresh
}