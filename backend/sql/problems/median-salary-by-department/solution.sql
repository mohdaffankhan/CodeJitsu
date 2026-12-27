SELECT d.name AS department,
       COUNT(*) AS headcount,
       ROUND((percentile_cont(0.5) WITHIN GROUP (ORDER BY e.salary))::numeric, 2) AS median_salary
FROM employees e
JOIN departments d ON d.id = e.department_id
GROUP BY d.name
ORDER BY department;
