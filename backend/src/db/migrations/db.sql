CREATE TABLE branches (
  id         VARCHAR2(36)   DEFAULT SYS_GUID() PRIMARY KEY,
  name       VARCHAR2(100)  NOT NULL,
  address    VARCHAR2(255)  NOT NULL,
  is_active  NUMBER(1)      DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TIMESTAMP      DEFAULT SYSTIMESTAMP
);
CREATE TABLE users (
  id            VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  first_name    VARCHAR2(100) NOT NULL,
  last_name     VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) NOT NULL UNIQUE,
  password_hash CLOB          NOT NULL,
  role          VARCHAR2(10)  DEFAULT 'user'   CHECK (role IN ('user', 'staff', 'manager', 'superadmin')),
  is_active     NUMBER(1)     DEFAULT 1 CHECK (is_active IN (0, 1)),
  transaction_pin VARCHAR2(20),
  created_at    TIMESTAMP     DEFAULT SYSTIMESTAMP,
  branch_id VARCHAR2(36) REFERENCES branches(id) ON DELETE SET NULL
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_branch_id ON users(branch_id);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE users_additional(
  user_id        VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bvn            VARCHAR2(11)  NOT NULL,
  address        VARCHAR2(100) NOT NULL,
  phone_number   VARCHAR2(15)  NOT NULL,
  date_of_birth  DATE          NOT NULL
)

CREATE INDEX idx_users_additional_user_id ON users_additional(user_id);






-- CREATE TABLE bank_staff (
--   id            VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
--   first_name    VARCHAR2(100) NOT NULL,
--   last_name     VARCHAR2(100) NOT NULL,
--   email         VARCHAR2(150) NOT NULL UNIQUE,
--   password_hash CLOB          NOT NULL,
--   phone_number   VARCHAR2(15)  NOT NULL,
--   role          VARCHAR2(10)  DEFAULT 'staff' CHECK (role IN ('manager','staff')),
    --   is_active     NUMBER(1)     DEFAULT 1 CHECK (is_active IN (0, 1)),
    --   created_at    TIMESTAMP     DEFAULT SYSTIMESTAMP,
    --   branch        VARCHAR2(36)  REFERENCES branches(id)
    -- );



CREATE TABLE accounts (
  id             VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  user_id        VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           VARCHAR2(10)  NOT NULL CHECK (type IN ('savings', 'current')),
  balance        NUMBER(15,2)  DEFAULT 0.00,
  account_number VARCHAR2(10)  NOT NULL UNIQUE,
  status         VARCHAR2(10)  DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at     TIMESTAMP     DEFAULT SYSTIMESTAMP
);
CREATE INDEX idx_accounts_user_id ON accounts(user_id);

CREATE TABLE account_requests (
  id           VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  user_id      VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_type VARCHAR2(10)  NOT NULL CHECK (account_type IN ('savings', 'current')),
  status       VARCHAR2(10)  DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by  VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at  TIMESTAMP,
  created_at   TIMESTAMP     DEFAULT SYSTIMESTAMP
);
CREATE INDEX idx_account_requests_user ON account_requests(user_id);
CREATE INDEX idx_account_requests_status ON account_requests(status);


CREATE TABLE transactions (
  id                   VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  account_id           VARCHAR2(36)  NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  type                 VARCHAR2(10)  NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'transfer')),
  amount               NUMBER(15,2)  NOT NULL,
  reference_account_id VARCHAR2(36)  REFERENCES accounts(id) ON DELETE SET NULL,
  initiated_by         VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
  timestamp            TIMESTAMP     DEFAULT SYSTIMESTAMP
);
CREATE INDEX idx_transactions_account  ON transactions(account_id);
CREATE INDEX idx_transactions_type     ON transactions(type);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);
-- ALTER TABLE SYSTEM.transactions
-- add description VARCHAR2(100)

CREATE TABLE sessions (
  id         VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  user_id    VARCHAR2(36)  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      CLOB          NOT NULL,
  revoked    NUMBER(1)     DEFAULT 0 NOT NULL CHECK (revoked IN (0, 1)),
  expires_at TIMESTAMP     NOT NULL,
  created_at TIMESTAMP     DEFAULT SYSTIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);

CREATE TABLE audit_log (
  id         VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  user_id    VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
  action     VARCHAR2(50)  NOT NULL,
  entity     VARCHAR2(50),
  entity_id  VARCHAR2(36),
  metadata   CLOB,
  ip_address VARCHAR2(45),
  timestamp  TIMESTAMP     DEFAULT SYSTIMESTAMP
);

CREATE INDEX idx_audit_log_user_id     ON audit_log(user_id);
CREATE INDEX idx_audit_log_action      ON audit_log(action);



CREATE TABLE transfers (
  id               VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  from_account_id  VARCHAR2(36)  NOT NULL REFERENCES accounts(id),
  to_account_id    VARCHAR2(36)  NOT NULL REFERENCES accounts(id),
  amount           NUMBER(15,2)  NOT NULL,
  initiated_by     VARCHAR2(36)  REFERENCES users(id) ON DELETE SET NULL,
  status           VARCHAR2(10)  DEFAULT 'completed'
                   CHECK (status IN ('completed', 'failed', 'reversed')),
  timestamp        TIMESTAMP     DEFAULT SYSTIMESTAMP
);

-- index for fast lookup by account
CREATE INDEX idx_transfers_from ON transfers(from_account_id);
CREATE INDEX idx_transfers_to   ON transfers(to_account_id);



CREATE TABLE failed_login_attempts (
  id          VARCHAR2(36)  DEFAULT SYS_GUID() PRIMARY KEY,
  email       VARCHAR2(150) NOT NULL,
  ip_address  VARCHAR2(45)  NOT NULL,
  attempt_at  TIMESTAMP     DEFAULT SYSTIMESTAMP
);

CREATE INDEX idx_failed_login_email ON failed_login_attempts(email);
CREATE INDEX idx_failed_login_ip ON failed_login_attempts(ip_address);


CREATE SEQUENCE account_number_seq
  START WITH 1000000000
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

CREATE SEQUENCE transfer_ref_seq
  START WITH     100000
  INCREMENT BY   1
  NOCACHE
  NOCYCLE;




-- login lookup — most frequent query in the whole system
CREATE INDEX idx_users_email       ON users(email);

-- filter staff by branch
CREATE INDEX idx_users_branch      ON users(branch_id);

-- filter by role (admin vs user)
CREATE INDEX idx_users_role        ON users(role);

-- ─── ACCOUNTS INDEXES ─────────────────────────────────────────────────────────

-- fetch all accounts for a user — used in dashboard
CREATE INDEX idx_accounts_user_id  ON accounts(user_id);

-- lookup by account number — used in transfers
CREATE INDEX idx_accounts_number   ON accounts(account_number);

-- filter by status — used in admin listings
CREATE INDEX idx_accounts_status   ON accounts(status);

-- ─── TRANSACTIONS INDEXES ─────────────────────────────────────────────────────

-- fetch transaction history for an account — most frequent query
CREATE INDEX idx_transactions_account   ON transactions(account_id);

-- filter by type (deposit/withdrawal/transfer)
CREATE INDEX idx_transactions_type      ON transactions(type);

-- filter by date range — used in history + statement
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);

-- composite index — account + timestamp together (most common history query)
CREATE INDEX idx_transactions_acct_time ON transactions(account_id, timestamp);

-- ─── TRANSFERS INDEXES ────────────────────────────────────────────────────────

CREATE INDEX idx_transfers_from    ON transfers(from_account_id);
CREATE INDEX idx_transfers_to      ON transfers(to_account_id);
CREATE INDEX idx_transfers_time    ON transfers(timestamp);

-- ─── ACCOUNT REQUESTS INDEXES ─────────────────────────────────────────────────

-- admin reviews pending requests — frequent query
CREATE INDEX idx_requests_status   ON account_requests(status);
CREATE INDEX idx_requests_user     ON account_requests(user_id);

-- ─── AUDIT LOG INDEXES ────────────────────────────────────────────────────────

-- filter audit by user
CREATE INDEX idx_audit_user_id     ON audit_log(user_id);

-- filter by action type
CREATE INDEX idx_audit_action      ON audit_log(action);

-- filter by date
CREATE INDEX idx_audit_timestamp   ON audit_log(timestamp);

-- ─── SESSIONS INDEXES ─────────────────────────────────────────────────────────

-- token lookup on every authenticated request
-- CREATE INDEX idx_sessions_token    ON sessions(token);
CREATE INDEX idx_sessions_user     ON sessions(user_id);