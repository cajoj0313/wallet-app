CREATE TABLE IF NOT EXISTS t_transaction_record (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  ledger_id BIGINT NOT NULL,
  type VARCHAR(16) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  category_id BIGINT NOT NULL,
  sub_category_id BIGINT DEFAULT NULL,
  note VARCHAR(255) DEFAULT NULL,
  transaction_date DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_user_ledger_date (user_id, ledger_id, transaction_date),
  KEY idx_category_id (category_id)
);
