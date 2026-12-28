WITH labelled AS (
  SELECT player_id, result,
         ROW_NUMBER() OVER (PARTITION BY player_id ORDER BY played_at)
       - ROW_NUMBER() OVER (PARTITION BY player_id, result ORDER BY played_at) AS run_id
  FROM games
), streaks AS (
  SELECT player_id, COUNT(*) AS len
  FROM labelled
  WHERE result = 'W'
  GROUP BY player_id, run_id
)
SELECT p.id AS player_id, p.name, COALESCE(MAX(s.len), 0) AS longest_streak
FROM players p
LEFT JOIN streaks s ON s.player_id = p.id
GROUP BY p.id, p.name
ORDER BY longest_streak DESC, player_id;
