-- Several transactions at the same instant, and ids in reverse time order.
INSERT INTO transactions (id, account_id, created_at, amount) VALUES
  (1, 7, '2025-03-01 12:00:00', 10),
  (2, 7, '2025-03-01 12:00:00', 20),
  (3, 7, '2025-03-01 12:00:00', -5),
  (4, 7, '2025-02-28 08:00:00', 100),
  (5, 8, '2025-03-02 00:00:00', 50),
  (6, 8, '2025-03-01 23:59:59', 25),
  (7, 8, '2025-03-02 00:00:00', -75);
