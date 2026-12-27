-- Some players have not played at all.
INSERT INTO players (id, name) VALUES
  (1, 'Lea'),
  (2, 'Max'),
  (3, 'Nia'),
  (4, 'Oli');
INSERT INTO games (id, player_id, played_at, result) VALUES
  (1, 2, '2025-04-01 09:00:00', 'L'),
  (2, 2, '2025-04-01 10:00:00', 'W'),
  (3, 2, '2025-04-01 11:00:00', 'L'),
  (4, 2, '2025-04-01 12:00:00', 'W'),
  (5, 2, '2025-04-01 13:00:00', 'W'),
  (6, 2, '2025-04-01 14:00:00', 'L');
