SELECT s.seat_id
FROM seats s
WHERE s.is_free
  AND EXISTS (
    SELECT 1
    FROM seats n
    WHERE n.is_free
      AND n.seat_id IN (s.seat_id - 1, s.seat_id + 1)
  )
ORDER BY s.seat_id;
