WITH months AS (
  SELECT DISTINCT customer_id, date_trunc('month', order_date)::date AS month
  FROM orders
  WHERE status <> 'cancelled'
)
SELECT c.id AS customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM months a
  JOIN months b ON b.customer_id = a.customer_id
               AND b.month = a.month + INTERVAL '1 month'
  WHERE a.customer_id = c.id
)
ORDER BY customer_id;
