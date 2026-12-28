SELECT COUNT(*) AS product_count,
       MIN(price) AS cheapest,
       MAX(price) AS priciest,
       ROUND(AVG(price), 2) AS average_price,
       SUM(stock) AS total_stock
FROM products;
