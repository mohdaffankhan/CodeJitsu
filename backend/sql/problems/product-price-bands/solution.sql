SELECT name, price,
       CASE
         WHEN price < 25 THEN 'budget'
         WHEN price < 100 THEN 'standard'
         ELSE 'premium'
       END AS band
FROM products;
