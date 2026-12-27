WITH days AS (
  SELECT DISTINCT user_id, login_date FROM logins
), islands AS (
  SELECT user_id,
         login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS island
  FROM days
)
SELECT DISTINCT user_id
FROM islands
GROUP BY user_id, island
HAVING COUNT(*) >= 3
ORDER BY user_id;
