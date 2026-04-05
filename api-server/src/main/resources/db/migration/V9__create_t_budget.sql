CREATE TABLE IF NOT EXISTS t_budget (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  ledger_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  period_type VARCHAR(16) NOT NULL,
  period_value VARCHAR(16) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_budget (user_id, ledger_id, category_id, period_type, period_value)
);
