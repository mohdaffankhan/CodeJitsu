WITH f AS (
  SELECT user1_id AS a, user2_id AS b FROM friendships
  UNION ALL
  SELECT user2_id, user1_id FROM friendships
), pairs AS (
  SELECT a AS user1_id, b AS user2_id
  FROM f
  WHERE a < b
)
SELECT p.user1_id, p.user2_id, COUNT(f2.b) AS mutual_friends
FROM pairs p
LEFT JOIN f f1 ON f1.a = p.user1_id
LEFT JOIN f f2 ON f2.a = p.user2_id AND f2.b = f1.b
GROUP BY p.user1_id, p.user2_id
ORDER BY p.user1_id, p.user2_id;
