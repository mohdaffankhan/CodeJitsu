SELECT COUNT(*) AS total_orders,
       COUNT(DISTINCT customer_id) AS customers,
       COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_orders,
       COUNT(DISTINCT customer_id) FILTER (WHERE status = 'delivered') AS customers_with_delivery
FROM orders;
