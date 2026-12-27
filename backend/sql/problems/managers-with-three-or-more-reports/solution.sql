SELECT m.id AS manager_id,
       m.first_name || ' ' || m.last_name AS manager,
       COUNT(*) AS direct_reports
FROM employees e
JOIN employees m ON m.id = e.manager_id
GROUP BY m.id, m.first_name, m.last_name
HAVING COUNT(*) >= 3
ORDER BY direct_reports DESC, manager_id;
