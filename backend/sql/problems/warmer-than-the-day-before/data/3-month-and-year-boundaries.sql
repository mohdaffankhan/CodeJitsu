-- Consecutive days across month and year ends, rows inserted out of order.
INSERT INTO daily_temps (reading_date, temp_c) VALUES
  ('2025-01-01', -3.0),
  ('2024-12-31', -6.5),
  ('2025-03-01', 7.1),
  ('2025-02-28', 7.0),
  ('2025-03-02', 7.1),
  ('2024-12-30', -5.0),
  ('2025-03-03', 7.2);
