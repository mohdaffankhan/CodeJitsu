WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS value
  FROM order_items
  GROUP BY order_id
), buckets AS (
  SELECT g AS from_value, g + 1000 AS to_value
  FROM generate_series(0, (SELECT FLOOR(MAX(value) / 1000) * 1000 FROM totals)::int, 1000) AS g
)
SELECT b.from_value, b.to_value, COUNT(t.order_id) AS orders
FROM buckets b
LEFT JOIN totals t ON t.value >= b.from_value AND t.value < b.to_value
GROUP BY b.from_value, b.to_value
ORDER BY b.from_value;
