SELECT o.id AS order_id, o.order_date, c.name AS customer
FROM orders o
INNER JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'delivered'
ORDER BY o.id;
