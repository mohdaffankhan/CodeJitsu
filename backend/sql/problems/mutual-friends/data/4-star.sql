-- A hub with spokes, plus one spoke-spoke friendship.
INSERT INTO users (id, name) VALUES
  (1, 'Ava'),
  (2, 'Ben'),
  (3, 'Cy'),
  (4, 'Dee'),
  (5, 'Eli'),
  (6, 'Fay'),
  (7, 'Gus');
INSERT INTO friendships (user1_id, user2_id) VALUES
  (4, 1),
  (4, 2),
  (3, 4),
  (4, 5),
  (6, 4),
  (6, 5),
  (7, 1);
