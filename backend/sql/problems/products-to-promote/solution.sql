SELECT id, name, price, stock
FROM products
WHERE NOT discontinued
  AND (price < 30 OR stock > 100);
