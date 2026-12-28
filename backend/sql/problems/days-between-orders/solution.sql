SELECT customer_id,
       id AS order_id,
       order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, id) AS days_since_previous
FROM orders
WHERE status <> 'cancelled'
ORDER BY customer_id, order_date, order_id;
