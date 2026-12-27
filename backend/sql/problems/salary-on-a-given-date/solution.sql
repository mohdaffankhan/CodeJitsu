SELECT DISTINCT ON (h.employee_id)
       h.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       h.salary
FROM salary_history h
JOIN employees e ON e.id = h.employee_id
WHERE h.effective_date <= DATE '2023-07-01'
ORDER BY h.employee_id, h.effective_date DESC;
