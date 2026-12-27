WITH RECURSIVE chart AS (
  SELECT id, first_name, last_name, 0 AS level
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.first_name, e.last_name, c.level + 1
  FROM employees e
  JOIN chart c ON e.manager_id = c.id
)
SELECT id, first_name || ' ' || last_name AS employee, level
FROM chart
ORDER BY level, id;
