-- A session that crosses midnight, rows inserted out of order, single-click sessions.
INSERT INTO clicks (id, user_id, clicked_at, page) VALUES
  (1, 5, '2025-05-05 00:10:00', 'cart'),
  (2, 5, '2025-05-04 23:50:00', 'home'),
  (3, 5, '2025-05-05 00:25:00', 'checkout'),
  (4, 6, '2025-05-04 09:00:00', 'home'),
  (5, 6, '2025-05-04 11:00:00', 'home'),
  (6, 6, '2025-05-04 13:00:00', 'home'),
  (7, 5, '2025-05-05 07:00:00', 'orders');
