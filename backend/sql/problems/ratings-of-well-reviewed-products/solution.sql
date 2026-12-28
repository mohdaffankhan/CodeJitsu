SELECT p.name AS product,
       COUNT(*) AS review_count,
       ROUND(AVG(r.rating), 2) AS avg_rating
FROM reviews r
JOIN products p ON p.id = r.product_id
GROUP BY p.id, p.name
HAVING COUNT(*) >= 3
ORDER BY avg_rating DESC, product;
