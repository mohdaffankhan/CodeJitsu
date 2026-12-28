WITH order_totals AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY o.customer_id
),
average AS (
  SELECT AVG(total) AS avg_total FROM order_totals
)
SELECT c.name AS customer, t.total AS total_spent
FROM order_totals t
JOIN customers c ON c.id = t.customer_id
CROSS JOIN average a
WHERE t.total > a.avg_total
ORDER BY total_spent DESC, customer;
