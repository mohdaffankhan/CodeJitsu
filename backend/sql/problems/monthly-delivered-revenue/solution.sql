SELECT to_char(o.order_date, 'YYYY-MM') AS month,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY to_char(o.order_date, 'YYYY-MM')
ORDER BY month;
