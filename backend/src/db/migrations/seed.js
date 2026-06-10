const oracledb = require('oracledb')
const bcrypt   = require('bcryptjs')
require('dotenv').config()

async function seed() {
  let connection

  try {
    connection = await oracledb.getConnection({
      user:          process.env.DB_USER,
      password:      process.env.DB_PASSWORD,
      connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE}`,
    })

    oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT

    console.log('🌱 Seeding database...')

    // ── 1. hash passwords ──────────────────────────────────────────────────
    const adminHash = await bcrypt.hash('Admin@1234', 12)
    const user1Hash = await bcrypt.hash('User@1234', 12)
    const user2Hash = await bcrypt.hash('User@1234', 12)

    // ── 2. insert users ────────────────────────────────────────────────────
    // admin
    const adminResult = await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (:firstName, :lastName, :email, :passwordHash, :role)
       RETURNING id INTO :id`,
      {
        firstName:    'Super',
        lastName:     'Admin',
        email:        'admin@bank.com',
        passwordHash: adminHash,
        role:         'admin',
        id:           { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const adminId = adminResult.outBinds.id[0]
    console.log(`✓ Admin created: ${adminId}`)

    // user 1
    const user1Result = await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (:firstName, :lastName, :email, :passwordHash, :role)
       RETURNING id INTO :id`,
      {
        firstName:    'Matthew',
        lastName:     'Eze',
        email:        'matthew@example.com',
        passwordHash: user1Hash,
        role:         'user',
        id:           { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const user1Id = user1Result.outBinds.id[0]
    console.log(`✓ User 1 created: ${user1Id}`)

    // user 2
    const user2Result = await connection.execute(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (:firstName, :lastName, :email, :passwordHash, :role)
       RETURNING id INTO :id`,
      {
        firstName:    'Chioma',
        lastName:     'Obi',
        email:        'chioma@example.com',
        passwordHash: user2Hash,
        role:         'user',
        id:           { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const user2Id = user2Result.outBinds.id[0]
    console.log(`✓ User 2 created: ${user2Id}`)

    // ── 3. insert users_additional ─────────────────────────────────────────
    await connection.execute(
      `INSERT INTO users_additional (user_id, bvn, address, phone_number, date_of_birth)
       VALUES (:userId, :bvn, :address, :phoneNumber, TO_DATE(:dob, 'YYYY-MM-DD'))`,
      {
        userId:      user1Id,
        bvn:         '12345678901',
        address:     '12 Balogun Street, Lagos Island, Lagos',
        phoneNumber: '08012345678',
        dob:         '1998-05-20',
      }
    )
    console.log(`✓ Profile created for user 1`)

    await connection.execute(
      `INSERT INTO users_additional (user_id, bvn, address, phone_number, date_of_birth)
       VALUES (:userId, :bvn, :address, :phoneNumber, TO_DATE(:dob, 'YYYY-MM-DD'))`,
      {
        userId:      user2Id,
        bvn:         '98765432109',
        address:     '5 Aminu Kano Crescent, Wuse 2, Abuja',
        phoneNumber: '09087654321',
        dob:         '2000-11-15',
      }
    )
    console.log(`✓ Profile created for user 2`)

    // ── 4. insert accounts ─────────────────────────────────────────────────
    const acc1Result = await connection.execute(
      `INSERT INTO accounts (user_id, type, balance, account_number, status)
       VALUES (:userId, :type, :balance, :accountNumber, :status)
       RETURNING id INTO :id`,
      {
        userId:        user1Id,
        type:          'savings',
        balance:       50000.00,
        accountNumber: '3012345678',
        status:        'approved',
        id:            { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const acc1Id = acc1Result.outBinds.id[0]
    console.log(`✓ Savings account created for user 1`)

    const acc2Result = await connection.execute(
      `INSERT INTO accounts (user_id, type, balance, account_number, status)
       VALUES (:userId, :type, :balance, :accountNumber, :status)
       RETURNING id INTO :id`,
      {
        userId:        user2Id,
        type:          'current',
        balance:       120000.00,
        accountNumber: '3087654321',
        status:        'approved',
        id:            { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 36 },
      }
    )
    const acc2Id = acc2Result.outBinds.id[0]
    console.log(`✓ Current account created for user 2`)

    // ── 5. insert account requests ─────────────────────────────────────────

    // pending request from user 1 (wants a current account too)
    await connection.execute(
      `INSERT INTO account_requests (user_id, account_type, status)
       VALUES (:userId, :accountType, :status)`,
      {
        userId:      user1Id,
        accountType: 'current',
        status:      'pending',
      }
    )
    console.log(`✓ Pending account request created for user 1`)

    // rejected request from user 2
    await connection.execute(
      `INSERT INTO account_requests (user_id, account_type, status, reviewed_by, reviewed_at)
       VALUES (:userId, :accountType, :status, :reviewedBy, SYSTIMESTAMP)`,
      {
        userId:      user2Id,
        accountType: 'savings',
        status:      'rejected',
        reviewedBy:  adminId,
      }
    )
    console.log(`✓ Rejected account request created for user 2`)

    // ── 6. insert transactions ─────────────────────────────────────────────

    // deposit into user 1 savings
    await connection.execute(
      `INSERT INTO transactions (account_id, type, amount, initiated_by)
       VALUES (:accountId, :type, :amount, :initiatedBy)`,
      {
        accountId:   acc1Id,
        type:        'deposit',
        amount:      50000.00,
        initiatedBy: adminId,
      }
    )
    console.log(`✓ Deposit transaction for user 1`)

    // deposit into user 2 current
    await connection.execute(
      `INSERT INTO transactions (account_id, type, amount, initiated_by)
       VALUES (:accountId, :type, :amount, :initiatedBy)`,
      {
        accountId:   acc2Id,
        type:        'deposit',
        amount:      120000.00,
        initiatedBy: adminId,
      }
    )
    console.log(`✓ Deposit transaction for user 2`)

    // transfer from user 2 → user 1
    await connection.execute(
      `INSERT INTO transactions (account_id, type, amount, reference_account_id, initiated_by)
       VALUES (:accountId, :type, :amount, :referenceAccountId, :initiatedBy)`,
      {
        accountId:          acc2Id,
        type:               'transfer',
        amount:             20000.00,
        referenceAccountId: acc1Id,
        initiatedBy:        user2Id,
      }
    )
    console.log(`✓ Transfer transaction user 2 → user 1`)

    // ── 7. commit everything ───────────────────────────────────────────────
    await connection.commit()
    console.log('\n✅ Seed complete')
    console.log('\n📋 Login credentials:')
    console.log('   Admin  → admin@bank.com     / Admin@1234')
    console.log('   User 1 → matthew@example.com / User@1234')
    console.log('   User 2 → chioma@example.com  / User@1234')

  } catch (err) {
    if (connection) await connection.rollback()
    console.error('❌ Seed failed:', err)
    process.exit(1)
  } finally {
    if (connection) await connection.close()
  }
}

seed()