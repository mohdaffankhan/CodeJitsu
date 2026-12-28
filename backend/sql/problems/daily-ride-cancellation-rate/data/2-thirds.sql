-- Rates of 1/3 and 2/3 (rounding) and a day with only cancellations.
INSERT INTO users (id, name, role, is_banned) VALUES
  (1, 'Asha', 'rider', FALSE),
  (2, 'Bram', 'rider', FALSE),
  (3, 'Cleo', 'rider', TRUE),
  (10, 'Esi', 'driver', FALSE),
  (11, 'Fynn', 'driver', FALSE);
INSERT INTO rides (id, rider_id, driver_id, ride_date, status) VALUES
  (1, 1, 10, '2025-07-10', 'cancelled_by_driver'),
  (2, 2, 11, '2025-07-10', 'completed'),
  (3, 1, 11, '2025-07-10', 'completed'),
  (4, 3, 10, '2025-07-10', 'cancelled_by_rider'),
  (5, 1, 10, '2025-07-11', 'cancelled_by_rider'),
  (6, 2, 10, '2025-07-11', 'cancelled_by_driver'),
  (7, 2, 11, '2025-07-11', 'completed'),
  (8, 2, 11, '2025-07-12', 'cancelled_by_driver'),
  (9, 1, 10, '2025-07-12', 'cancelled_by_rider');
