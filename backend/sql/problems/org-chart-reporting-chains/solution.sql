WITH RECURSIVE org AS (
  SELECT id, first_name || ' ' || last_name AS employee, 0 AS level,
         (first_name || ' ' || last_name)::text AS chain
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.first_name || ' ' || e.last_name, o.level + 1,
         o.chain || ' > ' || e.first_name || ' ' || e.last_name
  FROM employees e
  JOIN org o ON e.manager_id = o.id
)
SELECT id AS employee_id, employee, level, chain
FROM org
ORDER BY employee_id;
