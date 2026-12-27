SELECT CASE
         WHEN id % 2 = 1 AND id = (SELECT MAX(id) FROM seats) THEN id
         WHEN id % 2 = 1 THEN id + 1
         ELSE id - 1
       END AS id,
       student
FROM seats
ORDER BY id;
