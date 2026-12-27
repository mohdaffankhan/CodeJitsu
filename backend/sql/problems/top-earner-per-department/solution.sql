WITH ranked AS (
  SELECT e.*, RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rnk
  FROM employees e
  WHERE e.department_id IS NOT NULL
)
SELECT d.name AS department, r.first_name || ' ' || r.last_name AS employee, r.salary
FROM ranked r
JOIN departments d ON d.id = r.department_id
WHERE r.rnk = 1
ORDER BY department, employee;
