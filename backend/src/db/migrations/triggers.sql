

CREATE OR REPLACE TRIGGER trg_balance_change
AFTER UPDATE OF balance ON accounts
FOR EACH ROW
BEGIN
  INSERT INTO audit_log (
    user_id,
    action,
    entity,
    entity_id,
    metadata,
    timestamp
  ) VALUES (
    :NEW.user_id,
    'BALANCE_UPDATED',
    'accounts',
    :NEW.id,
    '{"old_balance":' || :OLD.balance || ',"new_balance":' || :NEW.balance || ',"difference":' || (:NEW.balance - :OLD.balance) || '}',
    SYSTIMESTAMP
  );
END;
/


CREATE OR REPLACE TRIGGER trg_savings_min_balance
BEFORE UPDATE OF balance ON accounts
FOR EACH ROW
WHEN (NEW.type = 'savings')
BEGIN
  IF :NEW.balance < 1000 THEN
    RAISE_APPLICATION_ERROR(
      -20001,
      'Savings account balance cannot fall below ₦1,000'
    );
  END IF;
END;
/

-- ─── TRIGGER 3: PREVENT OVERDRAFT BEYOND LIMIT ────────────────────────────────

CREATE OR REPLACE TRIGGER trg_current_overdraft_limit
BEFORE UPDATE OF balance ON accounts
FOR EACH ROW
WHEN (NEW.type = 'current')
BEGIN
  IF :NEW.balance < -50000 THEN
    RAISE_APPLICATION_ERROR(
      -20002,
      'Current account overdraft limit of ₦50,000 exceeded'
    );
  END IF;
END;
/


CREATE OR REPLACE TRIGGER trg_user_status_change
AFTER UPDATE OF is_active ON users
FOR EACH ROW
BEGIN
  IF :OLD.is_active != :NEW.is_active THEN
    INSERT INTO audit_log (
      user_id,
      action,
      entity,
      entity_id,
      metadata,
      timestamp
    ) VALUES (
      :NEW.id,
      CASE
        WHEN :NEW.is_active = 1 THEN 'USER_ENABLED'
        ELSE 'USER_DISABLED'
      END,
      'users',
      :NEW.id,
      '{}',
      SYSTIMESTAMP
    );
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_account_status_change
AFTER UPDATE OF status ON accounts
FOR EACH ROW
BEGIN
  IF :OLD.status != :NEW.status THEN
    INSERT INTO audit_log (
      user_id,
      action,
      entity,
      entity_id,
      metadata,
      timestamp
    ) VALUES (
      :NEW.user_id,
      'ACCOUNT_STATUS_CHANGED',
      'accounts',
      :NEW.id,
      '{"old_status":"' || :OLD.status || '","new_status":"' || :NEW.status || '"}',
      SYSTIMESTAMP
    );
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_request_reviewed
AFTER UPDATE OF status ON account_requests
FOR EACH ROW
BEGIN
  IF :OLD.status = 'pending' AND :NEW.status != 'pending' THEN
    INSERT INTO audit_log (
      user_id,
      action,
      entity,
      entity_id,
      metadata,
      timestamp
    ) VALUES (
      :NEW.reviewed_by,
      CASE
        WHEN :NEW.status = 'approved' THEN 'REQUEST_APPROVED'
        ELSE 'REQUEST_REJECTED'
      END,
      'account_requests',
      :NEW.id,
      '{"account_type":"' || :NEW.account_type || '","user_id":"' || :NEW.user_id || '"}',
      SYSTIMESTAMP
    );
  END IF;
END;
/