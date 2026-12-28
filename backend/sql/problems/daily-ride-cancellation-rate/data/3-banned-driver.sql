-- Only drivers are banned here; a naive rider-only check keeps their rides.
INSERT INTO users (id, name, role, is_banned) VALUES
  (1, 'Asha', 'rider', FALSE),
  (2, 'Bram', 'rider', FALSE),
  (10, 'Esi', 'driver', TRUE),
  (11, 'Fynn', 'driver', FALSE);
INSERT INTO rides (id, rider_id, driver_id, ride_date, status) VALUES
  (1, 1, 10, '2025-08-01', 'cancelled_by_driver'),
  (2, 1, 10, '2025-08-01', 'cancelled_by_driver'),
  (3, 2, 11, '2025-08-01', 'completed'),
  (4, 1, 11, '2025-08-01', 'completed'),
  (5, 2, 11, '2025-08-02', 'cancelled_by_rider'),
  (6, 1, 11, '2025-08-02', 'completed'),
  (7, 2, 11, '2025-08-02', 'completed'),
  (8, 1, 11, '2025-08-02', 'completed'),
  (9, 2, 11, '2025-08-02', 'completed'),
  (10, 1, 11, '2025-08-02', 'completed'),
  (11, 2, 11, '2025-08-02', 'completed');
