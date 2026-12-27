-- A single-transaction account and an account that goes negative.
INSERT INTO transactions (id, account_id, created_at, amount) VALUES
  (10, 1, '2025-01-15 10:00:00', 42),
  (11, 2, '2025-01-10 10:00:00', -30),
  (12, 2, '2025-01-11 10:00:00', 20),
  (13, 2, '2025-01-12 10:00:00', 15.55);
