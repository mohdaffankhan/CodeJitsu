-- Every warmer reading comes right after a gap, so nothing qualifies.
INSERT INTO daily_temps (reading_date, temp_c) VALUES
  ('2025-01-01', -4.0),
  ('2025-01-03', -1.0),
  ('2025-01-04', -2.5),
  ('2025-01-08', 3.0),
  ('2025-01-10', 5.0),
  ('2025-01-11', 4.0);
