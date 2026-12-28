SELECT o.id AS order_id,
       o.order_date,
       p.name AS product,
       cat.name AS category,
       oi.quantity
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
JOIN categories cat ON cat.id = p.category_id
WHERE o.status = 'shipped'
ORDER BY o.id, product;
