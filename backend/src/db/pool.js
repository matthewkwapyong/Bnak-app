const oracledb = require('oracledb')

const MAX_RETRIES = 10
const RETRY_DELAY_MS = 3000

let connectionPool;
async function connectWithRetry(retries = MAX_RETRIES) {
  for (let i = 1; i <= retries; i++) {
    try {
      connectionPool = await oracledb.createPool({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE}`,
        poolMin: 2,
        poolMax: 10,
        poolIncrement: 1,
      })
      console.log('✅ Oracle pool created')
      return
    } catch (err) {
      console.log(`⏳ Oracle not ready, attempt ${i}/${retries}...`)
      if (i === retries) throw err
      await new Promise(res => setTimeout(res, RETRY_DELAY_MS))
    }
  }
}

async function query(sql, params = [], fetchInfo = {}, autoCommit = true) {
  let connection
  try {
    connection = await oracledb.getConnection()
    const result = await connection.execute(sql, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo:fetchInfo,
      autoCommit,
    })
    return result
  } finally {
    if (connection) await connection.close()
  }
}

module.exports = { connectWithRetry, query }