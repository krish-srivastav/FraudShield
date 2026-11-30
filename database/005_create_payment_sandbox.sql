
USE fraudshield;

-- =====================================================
-- 1. CUSTOMER WALLETS
-- One wallet per customer per currency.
-- Balances start at zero. All funding must be ledger-backed.
-- =====================================================

CREATE TABLE IF NOT EXISTS wallets (
    id BIGINT NOT NULL AUTO_INCREMENT,
    customer_id BIGINT NOT NULL,
    wallet_reference VARCHAR(36) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    available_balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_wallet_reference (wallet_reference),
    UNIQUE KEY uq_wallet_customer_currency (customer_id, currency),
    UNIQUE KEY uq_wallet_id_customer (id, customer_id),

    KEY idx_wallet_customer_status (customer_id, status),

    CONSTRAINT fk_wallet_customer
        FOREIGN KEY (customer_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_wallet_balance
        CHECK (available_balance >= 0),

    CONSTRAINT chk_wallet_status
        CHECK (status IN ('ACTIVE', 'FROZEN', 'CLOSED'))

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================================
-- 2. BENEFICIARIES
-- Recipients are other wallets registered in the sandbox.
-- =====================================================

CREATE TABLE IF NOT EXISTS beneficiaries (
    id BIGINT NOT NULL AUTO_INCREMENT,

    owner_customer_id BIGINT NOT NULL,
    beneficiary_wallet_id BIGINT NOT NULL,

    nickname VARCHAR(80) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_owner_beneficiary (
        owner_customer_id,
        beneficiary_wallet_id
    ),

    UNIQUE KEY uq_beneficiary_id_owner (
        id,
        owner_customer_id
    ),

    UNIQUE KEY uq_beneficiary_id_wallet (
        id,
        beneficiary_wallet_id
    ),

    KEY idx_beneficiary_owner_status (
        owner_customer_id,
        status
    ),

    CONSTRAINT fk_beneficiary_owner
        FOREIGN KEY (owner_customer_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_beneficiary_wallet
        FOREIGN KEY (beneficiary_wallet_id)
        REFERENCES wallets(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_beneficiary_status
        CHECK (status IN ('ACTIVE', 'BLOCKED', 'REMOVED'))

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================================
-- 3. PAYMENT REQUESTS
-- Each record represents an actual payment attempt
-- in the simulated payment environment.
-- =====================================================

CREATE TABLE IF NOT EXISTS payment_requests (
    id BIGINT NOT NULL AUTO_INCREMENT,

    request_reference VARCHAR(64) NOT NULL,
    idempotency_key VARCHAR(100) NOT NULL,

    customer_id BIGINT NOT NULL,

    sender_wallet_id BIGINT NOT NULL,
    beneficiary_id BIGINT NOT NULL,
    recipient_wallet_id BIGINT NOT NULL,

    amount DECIMAL(15,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'INR',

    transaction_type VARCHAR(50) NOT NULL DEFAULT 'TRANSFER',
    location VARCHAR(100) NOT NULL,
    channel VARCHAR(30) NOT NULL DEFAULT 'SANDBOX',

    status VARCHAR(24) NOT NULL DEFAULT 'PENDING_SCREENING',

    risk_decision VARCHAR(20) DEFAULT NULL,
    risk_score SMALLINT UNSIGNED DEFAULT NULL,
    risk_severity VARCHAR(16) DEFAULT NULL,
    risk_factors JSON DEFAULT NULL,
    decision_message TEXT DEFAULT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL DEFAULT NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uq_payment_reference (request_reference),

    UNIQUE KEY uq_payment_idempotency (
        customer_id,
        idempotency_key
    ),

    KEY idx_payment_customer_created (customer_id, created_at),
    KEY idx_payment_status_created (status, created_at),
    KEY idx_payment_sender (sender_wallet_id),
    KEY idx_payment_recipient (recipient_wallet_id),
    KEY idx_payment_beneficiary (beneficiary_id),

    CONSTRAINT fk_payment_customer
        FOREIGN KEY (customer_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    -- Enforces that the sender wallet belongs to the paying customer.
    CONSTRAINT fk_payment_sender_owner
        FOREIGN KEY (sender_wallet_id, customer_id)
        REFERENCES wallets(id, customer_id)
        ON DELETE RESTRICT,

    -- Enforces that the selected beneficiary belongs to the customer.
    CONSTRAINT fk_payment_beneficiary_owner
        FOREIGN KEY (beneficiary_id, customer_id)
        REFERENCES beneficiaries(id, owner_customer_id)
        ON DELETE RESTRICT,

    -- Enforces that the beneficiary and recipient wallet match.
    CONSTRAINT fk_payment_beneficiary_recipient
        FOREIGN KEY (beneficiary_id, recipient_wallet_id)
        REFERENCES beneficiaries(id, beneficiary_wallet_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_payment_recipient_wallet
        FOREIGN KEY (recipient_wallet_id)
        REFERENCES wallets(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_payment_amount
        CHECK (amount > 0),

    CONSTRAINT chk_payment_different_wallets
        CHECK (sender_wallet_id <> recipient_wallet_id),

    CONSTRAINT chk_payment_risk_score
        CHECK (risk_score IS NULL OR risk_score <= 100),

    CONSTRAINT chk_payment_decision
        CHECK (
            risk_decision IS NULL OR
            risk_decision IN ('SAFE', 'REVIEW', 'HIGH_RISK')
        ),

    CONSTRAINT chk_payment_status
        CHECK (
            status IN (
                'PENDING_SCREENING',
                'HELD',
                'DECLINED',
                'COMPLETED',
                'FAILED',
                'REVERSED'
            )
        )

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================================
-- 4. DOUBLE-ENTRY LEDGER
-- Every completed transfer must have:
-- One DEBIT entry and one CREDIT entry.
-- Opening credits and authorised adjustments are also
-- recorded here.
-- =====================================================

CREATE TABLE IF NOT EXISTS ledger_entries (
    id BIGINT NOT NULL AUTO_INCREMENT,

    entry_reference VARCHAR(64) NOT NULL,
    payment_request_id BIGINT DEFAULT NULL,
    wallet_id BIGINT NOT NULL,

    entry_type VARCHAR(10) NOT NULL,

    amount DECIMAL(15,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'INR',

    balance_after DECIMAL(15,2) NOT NULL,

    entry_reason VARCHAR(32) NOT NULL,

    created_by_user_id BIGINT DEFAULT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_ledger_reference (entry_reference),

    UNIQUE KEY uq_payment_wallet_entry (
        payment_request_id,
        wallet_id,
        entry_type
    ),

    KEY idx_ledger_wallet_created (wallet_id, created_at),
    KEY idx_ledger_payment (payment_request_id),

    CONSTRAINT fk_ledger_payment
        FOREIGN KEY (payment_request_id)
        REFERENCES payment_requests(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_ledger_wallet
        FOREIGN KEY (wallet_id)
        REFERENCES wallets(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_ledger_actor
        FOREIGN KEY (created_by_user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_ledger_entry_type
        CHECK (entry_type IN ('DEBIT', 'CREDIT')),

    CONSTRAINT chk_ledger_amount
        CHECK (amount > 0),

    CONSTRAINT chk_ledger_balance
        CHECK (balance_after >= 0),

    CONSTRAINT chk_ledger_reason
        CHECK (
            entry_reason IN (
                'OPENING_CREDIT',
                'PAYMENT_TRANSFER',
                'ADMIN_ADJUSTMENT',
                'REVERSAL'
            )
        )

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================================
-- 5. PAYMENT LIFECYCLE EVENTS
-- Records status changes and other payment actions.
-- =====================================================

CREATE TABLE IF NOT EXISTS payment_events (
    id BIGINT NOT NULL AUTO_INCREMENT,

    payment_request_id BIGINT NOT NULL,

    event_type VARCHAR(64) NOT NULL,

    previous_status VARCHAR(24) DEFAULT NULL,
    new_status VARCHAR(24) NOT NULL,

    actor_user_id BIGINT DEFAULT NULL,

    details TEXT,

    thread_name VARCHAR(128) NOT NULL DEFAULT 'main',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_payment_events_history (
        payment_request_id,
        created_at
    ),

    KEY idx_payment_events_actor (
        actor_user_id,
        created_at
    ),

    CONSTRAINT fk_payment_event_request
        FOREIGN KEY (payment_request_id)
        REFERENCES payment_requests(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_payment_event_actor
        FOREIGN KEY (actor_user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================================
-- MIGRATION COMPLETE
-- Existing users, transactions and audit_logs are
-- preserved. No existing records are deleted.
-- =====================================================

SELECT
    TABLE_NAME,
    TABLE_ROWS
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'fraudshield'
  AND TABLE_NAME IN (
      'wallets',
      'beneficiaries',
      'payment_requests',
      'ledger_entries',
      'payment_events'
  )
ORDER BY TABLE_NAME;
