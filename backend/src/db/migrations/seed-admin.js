const oracledb = require('oracledb')
const bcrypt   = require('bcryptjs')
require('dotenv').config()

async function seedAdmin() {
  let connection

  try {
    connection = await oracledb.getConnection({
      user:          process.env.DB_USER,
      password:      process.env.DB_PASSWORD,
      connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE}`,
    })

    oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT

    console.log('🌱 Seeding Admin Account...')

    // ── 1. hash passwords ──────────────────────────────────────────────────
    const adminHash = await bcrypt.hash('Admin@1234', 12)

    // ── 2. insert admin ────────────────────────────────────────────────────
    const adminResult = await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (:firstName, :lastName, :email, :passwordHash, :role)
       RETURNING id INTO :id`,
      {
        firstName:    'Super',
        lastName:     'Admin',
        email:        'admin@denary.com',
        passwordHash: adminHash,
        role:         'admin',
        id:           { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const adminId = adminResult.outBinds.id[0]
    console.log(`✓ Admin created with ID: ${adminId}`)

    // ── 3. commit ──────────────────────────────────────────────────────────
    await connection.commit()
    console.log('\n✅ Admin Seed complete')
    console.log('\n📋 Login credentials:')
    console.log('   Admin  → admin@denary.com     / Admin@1234')

  } catch (err) {
    if (connection) await connection.rollback()
    
    // Check if it's a unique constraint violation (admin already exists)
    if (err.message && err.message.includes('unique constraint')) {
      console.log('⚠️ Admin account (admin@bank.com) already exists. Skipping.')
    } else {
      console.error('❌ Admin seed failed:', err)
      process.exit(1)
    }
  } finally {
    if (connection) await connection.close()
  }
}

seedAdmin()
