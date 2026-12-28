SELECT user_id,
       COUNT(DISTINCT event_time::date) AS active_days
FROM events
WHERE event_time >= TIMESTAMP '2025-03-09 00:00:00'
  AND event_time <  TIMESTAMP '2025-03-16 00:00:00'
GROUP BY user_id
HAVING COUNT(DISTINCT event_time::date) >= 3
ORDER BY user_id;
