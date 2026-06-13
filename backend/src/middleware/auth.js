const jwt = require("jsonwebtoken");
const { createId } = require("@paralleldrive/cuid2")
let oracledb = require("oracledb")
let bcrypt = require("bcryptjs");
const { query } = require("../db/pool");

function validateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    if (authHeader == undefined && !req.cookies?.accessToken)
        return res.status(401).send();

    const token = req.cookies?.accessToken || authHeader.split(" ")[1];

    if (token === null) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, function (err, decoded) {
        if (err) {
            console.error(err)
            return res.status(401);
        }
        req.tokenData = decoded;
        next();
    });
}

function generateAccessToken(user_id, role, branchId) {
    return jwt.sign({ sub: user_id, role, branchId }, process.env.JWT_SECRET, { expiresIn: "10h" });
}

async function issue_refresh_token(user_id, connection) {
    let jti = createId();
    let { token } = generateRefreshToken(user_id, jti)
    try {
        let token_hash = await bcrypt.hash(token, 3)
        const expires_at = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // 15 days expiry        
        await connection.execute(
            "INSERT INTO sessions (id,user_id,token,expires_at) VALUES (:id,:user_id,:token,:expires_at)",
            {
                id: jti,
                user_id,
                token: token_hash,
                expires_at
            }
        )
        return {
            token
        }
    } catch (error) {
        console.error(error)
        throw error
    }
}
function generateRefreshToken(user_id, jti) {
    let iat = Date.now();
    let token = jwt.sign({ jti, sub: user_id, iat }, process.env.JWT_SECRET, { expiresIn: "15d" });
    return {
        token,
    }
}

async function requireAuth(req, res, next) {
    try {
        // 1. extract token
        let token;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if (req.cookies && req.cookies.accessToken) {
            token = req.cookies.accessToken;
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        // 5. attach user info to request
        req.user = decoded
        next()

    } catch (err) {
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Invalid or expired token' })
        }
        next(err)
    }
}

function requireBranchScope(req, res, next) {
  if (req.user.role === 'superadmin') {
    req.branchId = null
    return next()
  }

  if (['manager', 'staff'].includes(req.user.role)) {
    req.branchId = req.user.branchId
    return next()
  }

  return res.status(403).json({ message: 'Access denied' })
}

async function getClients(req, res, next) {
  let sql = `SELECT * FROM users WHERE role = 'user'`
  const params = {}
  if (req.branchId) {
    sql += ` AND branch_id = :branchId`
    params.branchId = req.branchId
  }

  const result = await query(sql, params)
  
}
function requireRole(...roles) {
    return async (req, res, next) => {
        let connection;
        try {
            // connection = await pool.getConnection();
            const result = await query(
                "SELECT role FROM users WHERE id = :userId",
                { userId: req.user.sub }
            );
            console.log(result.rows)
            if (!roles.includes(result.rows[0].ROLE)) {
                return res.status(403).json({ success: false, message: 'Access denied' })
            }
            next()
        } catch (error) {
            console.error(error)
            return res.status(500).json({ success: false, message: 'Internal server error' })
        } finally {
            if (connection) {
                await connection.close();
            }
        }
    }
}

module.exports = {
    validateToken,
    generateAccessToken,
    generateRefreshToken,
    issue_refresh_token,
    requireAuth,
    requireRole
};
