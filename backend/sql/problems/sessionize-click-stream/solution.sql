WITH flagged AS (
  SELECT user_id, clicked_at,
         CASE
           WHEN LAG(clicked_at) OVER w IS NULL
             OR clicked_at - LAG(clicked_at) OVER w >= INTERVAL '30 minutes'
           THEN 1 ELSE 0
         END AS new_session
  FROM clicks
  WINDOW w AS (PARTITION BY user_id ORDER BY clicked_at)
), numbered AS (
  SELECT user_id, clicked_at,
         SUM(new_session) OVER (PARTITION BY user_id ORDER BY clicked_at
                                ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_no
  FROM flagged
), sessions AS (
  SELECT user_id, session_no,
         EXTRACT(EPOCH FROM MAX(clicked_at) - MIN(clicked_at)) / 60 AS minutes
  FROM numbered
  GROUP BY user_id, session_no
)
SELECT user_id,
       COUNT(*) AS sessions,
       ROUND(MAX(minutes)::numeric, 2) AS longest_session_minutes
FROM sessions
GROUP BY user_id
ORDER BY user_id;
