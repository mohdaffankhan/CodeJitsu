INSERT INTO inventory (sku, name, qty)
SELECT sku, name, SUM(qty)
FROM deliveries
GROUP BY sku, name
ON CONFLICT (sku) DO UPDATE
SET qty = inventory.qty + EXCLUDED.qty;
