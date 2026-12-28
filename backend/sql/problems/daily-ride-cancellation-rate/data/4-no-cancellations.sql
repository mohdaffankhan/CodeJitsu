INSERT INTO users (id, name, role, is_banned) VALUES
  (1, 'Asha', 'rider', FALSE),
  (10, 'Esi', 'driver', FALSE),
  (11, 'Fynn', 'driver', FALSE);
INSERT INTO rides (id, rider_id, driver_id, ride_date, status) VALUES
  (1, 1, 10, '2025-09-05', 'completed'),
  (2, 1, 11, '2025-09-05', 'completed'),
  (3, 1, 10, '2025-09-07', 'completed');
