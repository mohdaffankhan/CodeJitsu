WITH counts AS (
  SELECT referred_by, COUNT(*) AS referrals
  FROM customers
  WHERE referred_by IS NOT NULL
  GROUP BY referred_by
)
SELECT c.id AS customer_id, c.name, r.referrals
FROM counts r
JOIN customers c ON c.id = r.referred_by
WHERE r.referrals = (SELECT MAX(referrals) FROM counts)
ORDER BY customer_id;
