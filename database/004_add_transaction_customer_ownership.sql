
USE fraudshield;

ALTER TABLE transactions
ADD COLUMN customer_id BIGINT NULL AFTER id;

ALTER TABLE transactions
ADD CONSTRAINT fk_transactions_customer
FOREIGN KEY (customer_id)
REFERENCES users(id)
ON DELETE RESTRICT;

CREATE INDEX idx_transactions_customer_created
ON transactions(customer_id, created_at);
