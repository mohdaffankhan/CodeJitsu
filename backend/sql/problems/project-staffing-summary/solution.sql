SELECT p.name AS project,
       COUNT(a.employee_id) AS headcount,
       COALESCE(SUM(a.hours), 0) AS total_hours
FROM projects p
LEFT JOIN assignments a ON a.project_id = p.id
GROUP BY p.id, p.name
ORDER BY project;
