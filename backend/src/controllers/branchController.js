const { query } = require('../db/pool')

async function getAllBranches(req, res, next) {
  console.log("touched")
  try {
    const result = await query(`
      SELECT id, name, address
      FROM branches
      WHERE is_active = 1
      ORDER BY name
    `)

    res.status(200).json({
      success: true,
      data: result.rows
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  getAllBranches
}
