SELECT id, name
FROM products
WHERE name ILIKE '%kata%' OR name ILIKE '%dojo%';
