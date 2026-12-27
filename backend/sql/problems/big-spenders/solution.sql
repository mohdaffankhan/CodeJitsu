SELECT c.id AS customer_id,
       c.name,
       SUM(oi.quantity * oi.unit_price) AS total_spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY c.id, c.name
HAVING SUM(oi.quantity * oi.unit_price) > 3000
ORDER BY total_spent DESC, customer_id;
