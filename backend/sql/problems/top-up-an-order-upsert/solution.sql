INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT 3, p.id, v.quantity, p.price
FROM (VALUES (1, 2), (3, 1)) AS v(product_id, quantity)
JOIN products p ON p.id = v.product_id
ON CONFLICT (order_id, product_id)
DO UPDATE SET quantity = order_items.quantity + EXCLUDED.quantity;
