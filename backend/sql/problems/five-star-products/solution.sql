SELECT p.id, p.name
FROM products p
WHERE EXISTS (
  SELECT 1 FROM reviews r
  WHERE r.product_id = p.id AND r.rating = 5
)
ORDER BY p.id;
