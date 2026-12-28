WITH ranked AS (
  SELECT e.first_name, e.last_name, e.salary, e.department_id,
         DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS lvl
  FROM employees e
  WHERE e.department_id IS NOT NULL
)
SELECT d.name AS department,
       r.first_name || ' ' || r.last_name AS employee,
       r.salary
FROM ranked r
JOIN departments d ON d.id = r.department_id
WHERE r.lvl <= 3
ORDER BY department, r.salary DESC, employee;
