SELECT c.name AS category,
       p.name AS product,
       p.price,
       DENSE_RANK() OVER (PARTITION BY p.category_id ORDER BY p.price DESC) AS price_rank
FROM products p
JOIN categories c ON c.id = p.category_id
ORDER BY category, price_rank, product;
