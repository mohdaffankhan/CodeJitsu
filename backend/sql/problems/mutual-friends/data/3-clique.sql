-- Everybody knows everybody (stored in mixed directions).
INSERT INTO users (id, name) VALUES
  (1, 'Ava'),
  (2, 'Ben'),
  (3, 'Cy'),
  (4, 'Dee');
INSERT INTO friendships (user1_id, user2_id) VALUES
  (1, 2),
  (3, 1),
  (1, 4),
  (3, 2),
  (4, 2),
  (3, 4);
