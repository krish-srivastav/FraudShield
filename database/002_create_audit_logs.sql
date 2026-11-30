
USE fraudshield;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_id BIGINT NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    details TEXT,
    thread_name VARCHAR(128) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transactions(id)
        ON DELETE RESTRICT,

    INDEX idx_audit_transaction_created
        (transaction_id, created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4;
