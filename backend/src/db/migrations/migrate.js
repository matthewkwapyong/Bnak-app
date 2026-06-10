const oracledb = require('oracledb')
const fs = require('fs')
const path = require('path')
require('dotenv').config()



async function runMigrations() {
    let connection

    try {
        connection = await oracledb.getConnection({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE}`,
        })
const statements = [
  `CREATE TABLE users (
    id            VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    first_name    VARCHAR2(100) NOT NULL,
    last_name     VARCHAR2(100) NOT NULL,
    email         VARCHAR2(150) NOT NULL UNIQUE,
    password_hash CLOB          NOT NULL,
    role          VARCHAR2(10)  DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active     NUMBER(1)     DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at    TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`,

  `CREATE TABLE users_additional (
    user_id        VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bvn            VARCHAR2(11)  NOT NULL,
    address        VARCHAR2(100) NOT NULL,
    phone_number   VARCHAR2(15)  NOT NULL,
    date_of_birth  DATE          NOT NULL
  )`,

  `CREATE TABLE accounts (
    id             VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    user_id        VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type           VARCHAR2(10)  NOT NULL CHECK (type IN ('savings', 'current')),
    balance        NUMBER(15,2)  DEFAULT 0.00,
    account_number VARCHAR2(10)  NOT NULL UNIQUE,
    status         VARCHAR2(10)  DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at     TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`,

  `CREATE TABLE account_requests (
    id           VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    user_id      VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_type VARCHAR2(10)  NOT NULL CHECK (account_type IN ('savings', 'current')),
    status       VARCHAR2(10)  DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by  VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at  TIMESTAMP,
    created_at   TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`,

  `CREATE TABLE transactions (
    id                   VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    account_id           VARCHAR2(36)  NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    type                 VARCHAR2(10)  NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'transfer')),
    amount               NUMBER(15,2)  NOT NULL,
    reference_account_id VARCHAR2(36)  REFERENCES accounts(id) ON DELETE SET NULL,
    initiated_by         VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
    timestamp            TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`,

  `CREATE TABLE sessions (
    id         VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    user_id    VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token      CLOB          NOT NULL,
    revoked    NUMBER(1)     DEFAULT 0 CHECK (revoked IN (0, 1)),
    expires_at TIMESTAMP     NOT NULL,
    created_at TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`,

  `CREATE TABLE audit_log (
    id         VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
    user_id    VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
    action     VARCHAR2(50)  NOT NULL,
    entity     VARCHAR2(50),
    entity_id  VARCHAR2(36),
    metadata   CLOB,
    ip_address VARCHAR2(45),
    timestamp  TIMESTAMP     DEFAULT SYSTIMESTAMP
  )`
];

        for (const sql of statements) {
            try {
                // Note: Remove the semi-colons at the end of the strings!
                await connection.execute(sql);
                console.log(`✓ Statement executed successfully`);
            } catch (err) {
                if (err.errorNum === 955) { // ORA-00955: name is already used by an existing object
                    console.log(`⚠ Table already exists, skipping`);
                } else {
                    throw err;
                }
            }
        }

        console.log('\n✅ All migrations complete')
    } catch (err) {
        console.error('❌ Migration failed:', err)
        process.exit(1)
    } finally {
        if (connection) await connection.close()
    }
}

runMigrations()