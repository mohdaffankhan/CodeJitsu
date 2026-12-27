CREATE TABLE transactions (
  id         INT PRIMARY KEY,
  account_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL,
  amount     NUMERIC(10, 2) NOT NULL
);
COMMENT ON TABLE transactions IS 'Money moving in and out of bank accounts';
COMMENT ON COLUMN transactions.amount IS 'Positive for deposits, negative for withdrawals';
COMMENT ON COLUMN transactions.id IS 'Not necessarily in chronological order (rows are imported in batches)';
