SELECT c.id AS customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.customer_id = c.id AND o.status <> 'cancelled'
)
AND NOT EXISTS (
  SELECT 1
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.customer_id = c.id
    AND o.status <> 'cancelled'
    AND NOT EXISTS (
      SELECT 1 FROM reviews r
      WHERE r.customer_id = c.id AND r.product_id = oi.product_id
    )
)
ORDER BY customer_id;
