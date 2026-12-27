-- No two free seats are adjacent: empty answer.
INSERT INTO seats (seat_id, is_free) VALUES
  (1, TRUE), (2, FALSE), (3, TRUE), (4, FALSE), (5, TRUE), (6, FALSE), (7, TRUE);
