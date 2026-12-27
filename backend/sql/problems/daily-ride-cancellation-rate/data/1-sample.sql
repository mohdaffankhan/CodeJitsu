INSERT INTO users (id, name, role, is_banned) VALUES
  (1, 'Asha', 'rider', FALSE),
  (2, 'Bram', 'rider', TRUE),
  (3, 'Cleo', 'rider', FALSE),
  (4, 'Dmitri', 'rider', FALSE),
  (10, 'Esi', 'driver', FALSE),
  (11, 'Fynn', 'driver', FALSE),
  (12, 'Gita', 'driver', TRUE);
INSERT INTO rides (id, rider_id, driver_id, ride_date, status) VALUES
  (1, 1, 10, '2025-06-01', 'completed'),
  (2, 2, 10, '2025-06-01', 'cancelled_by_rider'),
  (3, 3, 11, '2025-06-01', 'completed'),
  (4, 4, 12, '2025-06-01', 'cancelled_by_driver'),
  (5, 1, 11, '2025-06-02', 'cancelled_by_driver'),
  (6, 2, 11, '2025-06-02', 'completed'),
  (7, 3, 10, '2025-06-02', 'completed'),
  (8, 4, 11, '2025-06-02', 'cancelled_by_rider'),
  (9, 3, 10, '2025-06-03', 'cancelled_by_rider'),
  (10, 4, 10, '2025-06-03', 'completed'),
  (11, 1, 12, '2025-06-03', 'cancelled_by_rider'),
  (12, 2, 10, '2025-06-04', 'cancelled_by_rider'),
  (13, 1, 12, '2025-06-04', 'completed');
