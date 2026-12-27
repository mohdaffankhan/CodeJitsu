SELECT id,
       order_date,
       EXTRACT(YEAR FROM order_date) AS order_year,
       date_trunc('month', order_date)::date AS order_month,
       shipped_date - order_date AS days_to_ship
FROM orders
WHERE shipped_date IS NOT NULL;
