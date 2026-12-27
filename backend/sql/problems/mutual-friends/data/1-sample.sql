-- 1-2-3 form a triangle; 3 and 4 share friend 5; 6 is alone.
INSERT INTO users (id, name) VALUES
  (1, 'Ava'),
  (2, 'Ben'),
  (3, 'Cy'),
  (4, 'Dee'),
  (5, 'Eli'),
  (6, 'Fay');
INSERT INTO friendships (user1_id, user2_id) VALUES
  (1, 2),
  (3, 1),
  (2, 3),
  (4, 3),
  (5, 3),
  (4, 5),
  (2, 4);
