WITH buckets (bucket, min_years, max_years, pos) AS (
  VALUES ('< 2 years', 0, 2, 1),
         ('2-5 years', 2, 5, 2),
         ('5+ years', 5, 1000, 3)
), tenure AS (
  SELECT EXTRACT(YEAR FROM age(DATE '2025-01-01', hire_date))::int AS years
  FROM employees
  WHERE hire_date <= DATE '2025-01-01'
)
SELECT b.bucket, COUNT(t.years) AS headcount
FROM buckets b
LEFT JOIN tenure t ON t.years >= b.min_years AND t.years < b.max_years
GROUP BY b.bucket, b.pos
ORDER BY b.pos;
