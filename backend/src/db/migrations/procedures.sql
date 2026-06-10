-- 012_stored_procedures.sql

-- ─── PROCEDURE 1: DEPOSIT ─────────────────────────────────────────────────────

CREATE OR REPLACE PROCEDURE proc_deposit (
  p_account_id   IN VARCHAR2,
  p_amount       IN NUMBER,
  p_initiated_by IN VARCHAR2
) AS
  v_status    VARCHAR2(10);
  v_type      VARCHAR2(10);
  v_balance   NUMBER;
  v_user_id   VARCHAR2(36);
BEGIN
  -- 1. fetch and lock the account row
  --    FOR UPDATE locks the row so no other transaction
  --    can touch it until this procedure commits or rolls back
  SELECT status, type, balance, user_id
  INTO   v_status, v_type, v_balance, v_user_id
  FROM   accounts
  WHERE  id = p_account_id
  FOR UPDATE;

  -- 2. validate account status
  IF v_status != 'approved' THEN
    RAISE_APPLICATION_ERROR(-20002, 'Account is not active');
  END IF;

  -- 3. validate amount
  IF p_amount <= 0 THEN
    RAISE_APPLICATION_ERROR(-20003, 'Deposit amount must be positive');
  END IF;

  -- 4. update balance
  UPDATE accounts
  SET    balance = balance + p_amount
  WHERE  id = p_account_id;

  -- 5. record transaction
  INSERT INTO transactions (
    account_id,
    type,
    amount,
    initiated_by
  ) VALUES (
    p_account_id,
    'deposit',
    p_amount,
    p_initiated_by
  );

  -- 6. commit everything atomically
  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    RAISE_APPLICATION_ERROR(-20004, 'Account not found');
  WHEN OTHERS THEN
    -- rollback everything if anything fails
    ROLLBACK;
    RAISE;
END proc_deposit;
/

-- ─── PROCEDURE 2: WITHDRAWAL ──────────────────────────────────────────────────

CREATE OR REPLACE PROCEDURE proc_withdraw (
  p_account_id   IN VARCHAR2,
  p_amount       IN NUMBER,
  p_initiated_by IN VARCHAR2
) AS
  v_status   VARCHAR2(10);
  v_type     VARCHAR2(10);
  v_balance  NUMBER;
  v_user_id  VARCHAR2(36);
BEGIN
  -- 1. fetch and lock account row
  SELECT status, type, balance, user_id
  INTO   v_status, v_type, v_balance, v_user_id
  FROM   accounts
  WHERE  id = p_account_id
  FOR UPDATE;

  -- 2. validate account status
  IF v_status != 'approved' THEN
    RAISE_APPLICATION_ERROR(-20002, 'Account is not active');
  END IF;

  -- 3. validate amount
  IF p_amount <= 0 THEN
    RAISE_APPLICATION_ERROR(-20003, 'Withdrawal amount must be positive');
  END IF;

  -- 4. enforce minimum balance for savings accounts
  IF v_type = 'savings' AND (v_balance - p_amount) < 1000 THEN
    RAISE_APPLICATION_ERROR(
      -20005,
      'Savings account must maintain a minimum balance of 1000'
    );
  END IF;

  -- 5. enforce overdraft limit for current accounts
  IF v_type = 'current' AND (v_balance - p_amount) < -50000 THEN
    RAISE_APPLICATION_ERROR(
      -20006,
      'Current account overdraft limit of 50000 exceeded'
    );
  END IF;

  -- 6. update balance
  UPDATE accounts
  SET    balance = balance - p_amount
  WHERE  id = p_account_id;

  -- 7. record transaction
  INSERT INTO transactions (
    account_id,
    type,
    amount,
    initiated_by
  ) VALUES (
    p_account_id,
    'withdrawal',
    p_amount,
    p_initiated_by
  );

  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    RAISE_APPLICATION_ERROR(-20004, 'Account not found');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END proc_withdraw;
/

-- ─── PROCEDURE 3: FUND TRANSFER ───────────────────────────────────────────────

CREATE OR REPLACE PROCEDURE proc_transfer (
  p_from_account_id IN VARCHAR2,
  p_to_account_id   IN VARCHAR2,
  p_amount          IN NUMBER,
  p_initiated_by    IN VARCHAR2
) AS
  v_from_status   VARCHAR2(10);
  v_from_type     VARCHAR2(10);
  v_from_balance  NUMBER;
  v_from_user_id  VARCHAR2(36);
  v_to_status     VARCHAR2(10);
  v_to_user_id    VARCHAR2(36);
BEGIN
  -- 1. validate inputs before touching DB
  IF p_amount <= 0 THEN
    RAISE_APPLICATION_ERROR(-20003, 'Transfer amount must be positive');
  END IF;

  IF p_from_account_id = p_to_account_id THEN
    RAISE_APPLICATION_ERROR(-20007, 'Cannot transfer to the same account');
  END IF;

  -- 2. lock BOTH accounts before reading
  --    always lock in the same order (by id) to prevent deadlocks
  --    if two transfers happen simultaneously involving the same accounts
  --    locking in consistent order means they queue up instead of deadlocking
  FOR acct IN (
    SELECT id FROM accounts
    WHERE  id IN (p_from_account_id, p_to_account_id)
    ORDER  BY id   -- consistent lock order
    FOR UPDATE
  ) LOOP
    NULL;  -- just acquiring the locks
  END LOOP;

  -- 3. fetch source account details
  SELECT status, type, balance, user_id
  INTO   v_from_status, v_from_type, v_from_balance, v_from_user_id
  FROM   accounts
  WHERE  id = p_from_account_id;

  -- 4. fetch destination account details
  SELECT status, user_id
  INTO   v_to_status, v_to_user_id
  FROM   accounts
  WHERE  id = p_to_account_id;

  -- 5. validate source account
  IF v_from_status != 'approved' THEN
    RAISE_APPLICATION_ERROR(-20002, 'Source account is not active');
  END IF;

  -- 6. validate destination account
  IF v_to_status != 'approved' THEN
    RAISE_APPLICATION_ERROR(-20008, 'Destination account is not active');
  END IF;

  -- 7. enforce balance rules on source account
  IF v_from_type = 'savings' AND (v_from_balance - p_amount) < 1000 THEN
    RAISE_APPLICATION_ERROR(
      -20005,
      'Insufficient funds. Savings account must maintain minimum balance of 1000'
    );
  END IF;

  IF v_from_type = 'current' AND (v_from_balance - p_amount) < -50000 THEN
    RAISE_APPLICATION_ERROR(
      -20006,
      'Current account overdraft limit of 50000 exceeded'
    );
  END IF;

  -- 8. debit source account
  UPDATE accounts
  SET    balance = balance - p_amount
  WHERE  id = p_from_account_id;

  -- 9. credit destination account
  UPDATE accounts
  SET    balance = balance + p_amount
  WHERE  id = p_to_account_id;

  -- 10. record debit side in transactions
  INSERT INTO transactions (
    account_id,
    type,
    amount,
    reference_account_id,
    initiated_by
  ) VALUES (
    p_from_account_id,
    'transfer',
    p_amount,
    p_to_account_id,
    p_initiated_by
  );

  -- 11. record credit side in transactions
  INSERT INTO transactions (
    account_id,
    type,
    amount,
    reference_account_id,
    initiated_by
  ) VALUES (
    p_to_account_id,
    'transfer',
    p_amount,
    p_from_account_id,
    p_initiated_by
  );

  -- 12. record in transfers table (the link between both accounts)
  INSERT INTO transfers (
    from_account_id,
    to_account_id,
    amount,
    initiated_by,
    status
  ) VALUES (
    p_from_account_id,
    p_to_account_id,
    p_amount,
    p_initiated_by,
    'completed'
  );

  -- 13. commit all 5 writes atomically
  --     debit + credit + 2 transaction rows + 1 transfer row
  --     all happen or none happen
  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20004, 'Account not found');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END proc_transfer;
/