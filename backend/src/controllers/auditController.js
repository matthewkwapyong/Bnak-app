const { query } = require('../db/pool')
let oracledb = require('oracledb')
// GET /api/audit?page=1&limit=50&action=&entity=&search=
async function getAuditLogs(req, res, next) {
  let connection;
  try {
    connection = await oracledb.getConnection()

    const {
      page = 1,
      limit = 50,
      action = '',
      entity = '',
      search = '',
    } = req.query

    const offset = (parseInt(page) - 1) * parseInt(limit)

    let conditions = []
    let params = {}

    if (action) {
      conditions.push(`a.action = :action`)
      params.action = action.toUpperCase()
    }

    if (entity) {
      conditions.push(`a.entity = :entity`)
      params.entity = entity.toLowerCase()
    }

    if (search) {
      conditions.push(`(
        LOWER(a.action)    LIKE :search OR
        LOWER(a.entity)    LIKE :search OR
        LOWER(a.entity_id) LIKE :search OR
        LOWER(u.email)     LIKE :search
      )`)
      params.search = `%${search.toLowerCase()}%`
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    const sql = `
      SELECT
        a.id,
        a.action,
        a.entity,
        a.entity_id,
        a.metadata,
        a.ip_address,
        a.timestamp,
        u.email        AS user_email,
        u.first_name   AS user_first_name,
        u.last_name    AS user_last_name,
        u.role         AS user_role
      FROM audit_log a
      LEFT JOIN users u ON u.id = a.user_id ${where}
      ORDER BY a.timestamp DESC
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `

    // params.offset = offset
    // params.limit = parseInt(limit)

    const countSql = `
      SELECT COUNT(*) AS total
      FROM audit_log a
      LEFT JOIN users u ON u.id = a.user_id
      ${where}
    `

    const [result, countResult] = await Promise.all([
      connection.execute(sql, { ...params, offset, limit: parseInt(limit) }, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
        fetchInfo: {
          "METADATA": { type: oracledb.STRING }
        }
      }),
      connection.execute(countSql, { ...params }, {
        fetchInfo: { "METADATA": { type: oracledb.STRING } },
      }),
    ])
    const total = countResult.rows[0]?.TOTAL || 0
    const logs = result.rows.map(row => ({
      id: row.ID,
      action: row.ACTION,
      entity: row.ENTITY,
      entityId: row.ENTITY_ID,
      metadata: row.METADATA,
      ipAddress: row.IP_ADDRESS,
      timestamp: row.TIMESTAMP,
      user: {
        email: row.USER_EMAIL,
        firstName: row.USER_FIRST_NAME,
        lastName: row.USER_LAST_NAME,
        role: row.USER_ROLE,
      },
    }))

    return res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: Number(total),
          totalPages: Math.ceil(Number(total) / parseInt(limit)),
        },
      },
    })

  } catch (err) {
    next(err)
  }
}

module.exports = { getAuditLogs }
