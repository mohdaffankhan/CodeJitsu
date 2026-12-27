-- A 4-cycle: neighbours on the cycle share no friend.
INSERT INTO users (id, name) VALUES
  (1, 'Ava'),
  (2, 'Ben'),
  (3, 'Cy'),
  (4, 'Dee'),
  (5, 'Eli');
INSERT INTO friendships (user1_id, user2_id) VALUES
  (2, 1),
  (3, 2),
  (4, 3),
  (1, 4),
  (5, 1);
