CREATE TABLE IF NOT EXISTS t_transaction_tag_rel (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  transaction_id BIGINT NOT NULL,
  tag_id BIGINT NOT NULL,
  KEY idx_transaction_id (transaction_id),
  KEY idx_tag_id (tag_id)
);
