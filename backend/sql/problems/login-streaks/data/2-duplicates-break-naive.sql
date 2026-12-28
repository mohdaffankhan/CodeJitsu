-- Same-day duplicates: a naive ROW_NUMBER over raw rows splits the streak.
INSERT INTO logins (user_id, login_date) VALUES
  (5, '2025-01-01'), (5, '2025-01-01'), (5, '2025-01-02'), (5, '2025-01-02'), (5, '2025-01-03'),
  (6, '2025-01-01'), (6, '2025-01-01'), (6, '2025-01-01'),
  (7, '2025-01-05'), (7, '2025-01-07'), (7, '2025-01-08');
