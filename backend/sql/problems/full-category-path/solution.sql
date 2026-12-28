WITH RECURSIVE paths AS (
  SELECT id, name::text AS path
  FROM categories
  WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, p.path || ' > ' || c.name
  FROM categories c
  JOIN paths p ON c.parent_id = p.id
)
SELECT pr.id AS product_id, pr.name AS product, pa.path AS category_path
FROM products pr
JOIN paths pa ON pa.id = pr.category_id
ORDER BY product_id;
