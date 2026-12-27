-- Hand-made edge cases: pay cuts (MAX(salary) is wrong), a change exactly on
-- the audit date, one the day after, and someone hired after the date.
INSERT INTO departments (id, name, location, budget) VALUES
  (1, 'Engineering', 'Berlin', 900000);
INSERT INTO employees (id, first_name, last_name, email, department_id, manager_id, job_title, salary, hire_date, bonus_pct) VALUES
  (1, 'Rosa', 'Ibarra', 'rosa.ibarra@kumite.dev', NULL, NULL, 'CEO', 240000, '2015-01-01', 20),
  (2, 'Tomas', 'Berg', 'tomas.berg@kumite.dev', 1, 1, 'Staff Engineer', 150000, '2019-04-01', NULL),
  (3, 'Lea', 'Fontaine', 'lea.fontaine@kumite.dev', 1, 2, 'Software Engineer', 95000, '2021-02-15', 5),
  (4, 'Omar', 'Said', 'omar.said@kumite.dev', 1, 2, 'Software Engineer', 90000, '2022-09-01', NULL),
  (5, 'Mina', 'Cho', 'mina.cho@kumite.dev', 1, 2, 'Senior Engineer', 120000, '2023-07-02', 10);
INSERT INTO salary_history (employee_id, effective_date, salary) VALUES
  (1, '2015-01-01', 200000), (1, '2020-01-01', 260000), (1, '2023-01-01', 240000),
  (2, '2019-04-01', 130000), (2, '2023-07-01', 150000),
  (3, '2021-02-15', 85000), (3, '2023-07-02', 95000),
  (4, '2022-09-01', 100000), (4, '2023-03-01', 90000),
  (5, '2023-07-02', 120000);
