WITH monthly AS (
  SELECT date_trunc('month', o.order_date)::date AS m,
         SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY 1
), with_prev AS (
  SELECT m, revenue,
         LAG(m) OVER (ORDER BY m) AS prev_m,
         LAG(revenue) OVER (ORDER BY m) AS prev_revenue
  FROM monthly
)
SELECT to_char(m, 'YYYY-MM') AS month,
       revenue,
       CASE WHEN prev_m = m - INTERVAL '1 month'
            THEN ROUND((revenue - prev_revenue) * 100 / prev_revenue, 2)
       END AS growth_pct
FROM with_prev
ORDER BY month;
