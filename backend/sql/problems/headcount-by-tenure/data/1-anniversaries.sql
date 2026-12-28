-- Hire dates right on and next to the 2- and 5-year anniversaries, a leap day,
-- and one future hire that must be ignored.
INSERT INTO employees (id, first_name, last_name, email, department_id, manager_id, job_title, salary, hire_date, bonus_pct) VALUES
  (1, 'Rosa', 'Ibarra', 'rosa.ibarra@kumite.dev', NULL, NULL, 'CEO', 240000, '2020-01-01', 20),
  (2, 'Tomas', 'Berg', 'tomas.berg@kumite.dev', NULL, 1, 'Staff Engineer', 150000, '2020-01-02', NULL),
  (3, 'Lea', 'Fontaine', 'lea.fontaine@kumite.dev', NULL, 1, 'Software Engineer', 95000, '2023-01-01', 5),
  (4, 'Omar', 'Said', 'omar.said@kumite.dev', NULL, 1, 'Software Engineer', 90000, '2023-01-02', NULL),
  (5, 'Mina', 'Cho', 'mina.cho@kumite.dev', NULL, 1, 'Senior Engineer', 120000, '2024-02-29', 10),
  (6, 'Ivo', 'Petrov', 'ivo.petrov@kumite.dev', NULL, 1, 'Intern', 40000, '2025-01-02', NULL);
