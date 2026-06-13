const { query } = require('../db/pool')
const { User } = require('../models')
const oracledb = require('oracledb')

async function createBranch(req, res, next) {
  try {
    const { name, address } = req.body
    if (!name || !address) {
      return res.status(400).json({ success: false, message: 'Branch name and address are required' })
    }
    const result = await query(
      `INSERT INTO branches (name, address) VALUES (:name, :address) RETURNING id INTO :id`,
      { name, address, id: { type: oracledb.STRING, dir: oracledb.BIND_OUT } }
    )
    res.status(201).json({ success: true, message: 'Branch created successfully', data: { id: result.outBinds.id[0] } })
  } catch (err) {
    next(err)
  }
}

async function getBranches(req, res, next) {
  try {
    const result = await query(`SELECT id, name, address, is_active, created_at FROM branches ORDER BY created_at DESC`)
    res.status(200).json({ success: true, data: result.rows })
  } catch (err) {
    next(err)
  }
}

async function getBranchById(req, res, next) {
  try {
    const { id } = req.params
    const branchRes = await query(`SELECT id, name, address, is_active, created_at FROM branches WHERE id = :id`, { id })
    if (branchRes.rows.length === 0) return res.status(404).json({ success: false, message: 'Branch not found' })

    const statsRes = await query(`
      SELECT 
        SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as TOTAL_MANAGERS,
        SUM(CASE WHEN role = 'staff' THEN 1 ELSE 0 END) as TOTAL_STAFF,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as TOTAL_CUSTOMERS
      FROM users WHERE branch_id = :id
    `, { id })
    
    res.status(200).json({
      success: true,
      data: {
        branch: branchRes.rows[0],
        stats: {
            total_managers: statsRes.rows[0]?.TOTAL_MANAGERS || 0,
            total_staff: statsRes.rows[0]?.TOTAL_STAFF || 0,
            total_customers: statsRes.rows[0]?.TOTAL_CUSTOMERS || 0
        }
      }
    })
  } catch (err) {
    next(err)
  }
}

async function toggleBranchStatus(req, res, next) {
  try {
    const { id, action } = req.params // action is 'enable' or 'disable'
    const isActive = action === 'enable' ? 1 : 0
    await query(`UPDATE branches SET is_active = :isActive WHERE id = :id`, { isActive, id })
    res.status(200).json({ success: true, message: `Branch ${action}d successfully` })
  } catch (err) {
    next(err)
  }
}

async function createManager(req, res, next) {
  try {
    const { firstName, lastName, email, password, branchId } = req.body
    if (!firstName || !lastName || !email || !password || !branchId) {
      return res.status(400).json({ success: false, message: 'All fields are required' })
    }
    const branchCheck = await query(`SELECT id FROM branches WHERE id = :branchId`, { branchId })
    if (branchCheck.rows.length === 0) return res.status(404).json({ success: false, message: 'Branch not found' })

    const passwordHash = await User.hashPassword(password)
    const result = await query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, branch_id)
       VALUES (:first_name, :last_name, :email, :password_hash, 'manager', :branch_id)
       RETURNING id INTO :id`,
      {
        first_name: firstName, last_name: lastName, email, password_hash: passwordHash, branch_id: branchId,
        id: { type: oracledb.STRING, dir: oracledb.BIND_OUT }
      }
    )
    res.status(201).json({ success: true, message: 'Manager created successfully', data: { id: result.outBinds.id[0] } })
  } catch (err) {
    if (err.message.includes('unique constraint')) return res.status(400).json({ success: false, message: 'Email already exists' })
    next(err)
  }
}

async function getManagers(req, res, next) {
  try {
    const result = await query(`
      SELECT u.id, u.first_name, u.last_name, u.email, u.is_active, u.created_at, b.name as branch_name, b.id as branch_id
      FROM users u
      LEFT JOIN branches b ON u.branch_id = b.id
      WHERE u.role = 'manager'
      ORDER BY u.created_at DESC
    `)
    res.status(200).json({ success: true, data: result.rows })
  } catch (err) {
    next(err)
  }
}

async function toggleManagerStatus(req, res, next) {
  try {
    const { id, action } = req.params
    const isActive = action === 'enable' ? 1 : 0
    await query(`UPDATE users SET is_active = :isActive WHERE id = :id AND role = 'manager'`, { isActive, id })
    res.status(200).json({ success: true, message: `Manager ${action}d successfully` })
  } catch (err) {
    next(err)
  }
}

async function transferManager(req, res, next) {
  try {
    const { id } = req.params
    const { newBranchId } = req.body
    if (!newBranchId) return res.status(400).json({ success: false, message: 'New branch ID is required' })

    const branchCheck = await query(`SELECT id FROM branches WHERE id = :newBranchId`, { newBranchId })
    if (branchCheck.rows.length === 0) return res.status(404).json({ success: false, message: 'New branch not found' })

    await query(`UPDATE users SET branch_id = :newBranchId WHERE id = :id AND role = 'manager'`, { newBranchId, id })
    res.status(200).json({ success: true, message: 'Manager transferred successfully' })
  } catch (err) {
    next(err)
  }
}

async function getAnalytics(req, res, next) {
  try {
    const statsRes = await query(`
      SELECT 
        SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as TOTAL_MANAGERS,
        SUM(CASE WHEN role = 'staff' THEN 1 ELSE 0 END) as TOTAL_STAFF,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as TOTAL_CUSTOMERS
      FROM users
    `)
    const branchesRes = await query(`SELECT COUNT(*) as TOTAL_BRANCHES FROM branches`)
    const requestsRes = await query(`SELECT COUNT(*) as PENDING_REQUESTS FROM account_requests WHERE status = 'pending'`)
    const accountsRes = await query(`SELECT COUNT(*) as TOTAL_ACCOUNTS FROM accounts`)

    res.status(200).json({
      success: true,
      data: {
        total_branches: branchesRes.rows[0]?.TOTAL_BRANCHES || 0,
        total_managers: statsRes.rows[0]?.TOTAL_MANAGERS || 0,
        total_staff: statsRes.rows[0]?.TOTAL_STAFF || 0,
        total_customers: statsRes.rows[0]?.TOTAL_CUSTOMERS || 0,
        pending_requests: requestsRes.rows[0]?.PENDING_REQUESTS || 0,
        total_accounts: accountsRes.rows[0]?.TOTAL_ACCOUNTS || 0
      }
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  createBranch,
  getBranches,
  getBranchById,
  toggleBranchStatus,
  createManager,
  getManagers,
  toggleManagerStatus,
  transferManager,
  getAnalytics
}
