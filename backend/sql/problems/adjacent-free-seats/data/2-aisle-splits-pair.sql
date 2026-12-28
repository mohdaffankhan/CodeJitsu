-- Seats 5 and 7 are both free but 6 is an aisle; 11-12 are a real pair.
INSERT INTO seats (seat_id, is_free) VALUES
  (1, FALSE), (2, TRUE), (3, FALSE), (4, FALSE), (5, TRUE),
  (7, TRUE), (8, FALSE), (9, FALSE), (10, FALSE), (11, TRUE), (12, TRUE),
  (14, TRUE), (15, FALSE);
