SELECT id, customer_id, order_date, status
FROM orders
WHERE status IN ('pending', 'shipped')
  AND order_date BETWEEN '2024-07-01' AND '2025-06-30';
