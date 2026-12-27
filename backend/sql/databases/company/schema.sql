-- Kumite Labs: a mid-sized software company.

CREATE TABLE departments (
  id       SERIAL PRIMARY KEY,
  name     VARCHAR(60) NOT NULL UNIQUE,
  location VARCHAR(60) NOT NULL,
  budget   NUMERIC(12, 2) NOT NULL
);
COMMENT ON TABLE departments IS 'Teams the company is organised into';

CREATE TABLE employees (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  department_id INT REFERENCES departments(id),
  manager_id    INT REFERENCES employees(id),
  job_title     VARCHAR(60) NOT NULL,
  salary        NUMERIC(10, 2) NOT NULL,
  hire_date     DATE NOT NULL,
  bonus_pct     NUMERIC(4, 2)
);
COMMENT ON TABLE employees IS 'Everyone on the payroll';
COMMENT ON COLUMN employees.department_id IS 'NULL for staff not yet assigned to a department';
COMMENT ON COLUMN employees.manager_id IS 'Direct manager; NULL for the CEO';
COMMENT ON COLUMN employees.bonus_pct IS 'Yearly bonus as a percentage of salary; NULL if not eligible';

CREATE TABLE projects (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(80) NOT NULL UNIQUE,
  department_id INT NOT NULL REFERENCES departments(id),
  start_date    DATE NOT NULL,
  end_date      DATE,
  budget        NUMERIC(12, 2) NOT NULL
);
COMMENT ON COLUMN projects.end_date IS 'NULL while the project is still running';

CREATE TABLE assignments (
  employee_id INT NOT NULL REFERENCES employees(id),
  project_id  INT NOT NULL REFERENCES projects(id),
  role        VARCHAR(40) NOT NULL,
  hours       INT NOT NULL CHECK (hours >= 0),
  PRIMARY KEY (employee_id, project_id)
);
COMMENT ON TABLE assignments IS 'Who works on which project, and for how many hours';

CREATE TABLE salary_history (
  employee_id    INT NOT NULL REFERENCES employees(id),
  effective_date DATE NOT NULL,
  salary         NUMERIC(10, 2) NOT NULL,
  PRIMARY KEY (employee_id, effective_date)
);
COMMENT ON TABLE salary_history IS 'Every salary an employee has had, from the date it took effect';
