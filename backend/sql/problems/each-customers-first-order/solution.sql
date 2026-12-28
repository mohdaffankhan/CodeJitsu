WITH ranked AS (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.id) AS rn
  FROM orders o
)
SELECT r.customer_id, c.name, r.id AS order_id, r.order_date
FROM ranked r
JOIN customers c ON c.id = r.customer_id
WHERE r.rn = 1
ORDER BY r.customer_id;
