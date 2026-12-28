-- A young company: the 5+ bucket is empty and must still appear with 0.
INSERT INTO employees (id, first_name, last_name, email, department_id, manager_id, job_title, salary, hire_date, bonus_pct) VALUES
  (1, 'Rosa', 'Ibarra', 'rosa.ibarra@kumite.dev', NULL, NULL, 'CEO', 240000, '2021-06-01', 20),
  (2, 'Tomas', 'Berg', 'tomas.berg@kumite.dev', NULL, 1, 'Staff Engineer', 150000, '2021-06-15', NULL),
  (3, 'Lea', 'Fontaine', 'lea.fontaine@kumite.dev', NULL, 1, 'Software Engineer', 95000, '2024-03-01', 5),
  (4, 'Omar', 'Said', 'omar.said@kumite.dev', NULL, 1, 'Software Engineer', 90000, '2025-01-01', NULL);
