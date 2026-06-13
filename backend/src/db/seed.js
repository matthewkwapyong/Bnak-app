require('dotenv').config()
const oracledb = require('oracledb')
const bcrypt = require('bcryptjs')

async function seed() {
  let connection;
  try {
    console.log('Connecting to database...')
    connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE}`
    })
    console.log('Connected!')

    const defaultPassword = 'password123'
    const passwordHash = await bcrypt.hash(defaultPassword, 10)

    console.log('Seeding branches...')
    const branch1 = await connection.execute(
      `INSERT INTO branches (name, address) VALUES (:name, :address) RETURNING id INTO :id`,
      { name: 'Bwari HQ', address: 'Veritas University Main Campus, Bwari', id: { type: oracledb.STRING, dir: oracledb.BIND_OUT } },
      { autoCommit: true, outFormat: oracledb.OUT_FORMAT_OBJECT }
    )
    const bwariBranchId = branch1.outBinds.id[0]

    const branch2 = await connection.execute(
      `INSERT INTO branches (name, address) VALUES (:name, :address) RETURNING id INTO :id`,
      { name: 'Gwarinpa Branch', address: '3rd Avenue, Gwarinpa Estate, Abuja', id: { type: oracledb.STRING, dir: oracledb.BIND_OUT } },
      { autoCommit: true, outFormat: oracledb.OUT_FORMAT_OBJECT }
    )
    const gwarinpaBranchId = branch2.outBinds.id[0]
    console.log('Branches seeded successfully.')

    console.log('Seeding administrative users...')
    // Superadmin
    await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role) 
       VALUES ('System', 'Superadmin', 'superadmin@veritas.edu.ng', :hash, 'superadmin')`,
      { hash: passwordHash },
      { autoCommit: true }
    )

    // Manager (assigned to Bwari HQ)
    await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, branch_id) 
       VALUES ('Branch', 'Manager', 'manager@veritas.edu.ng', :hash, 'manager', :branch_id)`,
      { hash: passwordHash, branch_id: bwariBranchId },
      { autoCommit: true }
    )

    // Staff (assigned to Bwari HQ)
    await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, branch_id) 
       VALUES ('Branch', 'Staff', 'staff@veritas.edu.ng', :hash, 'staff', :branch_id)`,
      { hash: passwordHash, branch_id: bwariBranchId },
      { autoCommit: true }
    )
    console.log('Users seeded successfully. Default password is: password123')

  } catch (err) {
    if (err.message.includes('unique constraint')) {
      console.log('Data already seeded (unique constraint hit).')
    } else {
      console.error('Seeding error:', err)
    }
  } finally {
    if (connection) {
      await connection.close()
      console.log('Database connection closed.')
    }
  }
}

seed()
