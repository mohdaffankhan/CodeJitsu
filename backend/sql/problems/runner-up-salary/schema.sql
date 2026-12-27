CREATE TABLE payroll (
  id     SERIAL PRIMARY KEY,
  name   VARCHAR(60) NOT NULL,
  salary NUMERIC(10, 2) NOT NULL
);
COMMENT ON TABLE payroll IS 'One row per employee and their yearly salary';
