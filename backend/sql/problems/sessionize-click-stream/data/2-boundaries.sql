-- Gaps of exactly 30:00 (new session) and 29:59 (same session), and two clicks at the same instant.
INSERT INTO clicks (id, user_id, clicked_at, page) VALUES
  (1, 7, '2025-05-03 10:00:00', 'home'),
  (2, 7, '2025-05-03 10:30:00', 'docs'),
  (3, 7, '2025-05-03 10:59:59', 'docs'),
  (4, 7, '2025-05-03 10:59:59', 'api'),
  (5, 8, '2025-05-03 12:00:00', 'home'),
  (6, 8, '2025-05-03 12:29:59', 'home'),
  (7, 8, '2025-05-03 12:59:58', 'home'),
  (8, 8, '2025-05-03 13:29:57', 'home');
