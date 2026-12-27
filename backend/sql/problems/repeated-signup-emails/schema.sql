CREATE TABLE accounts (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(40) NOT NULL,
  email      VARCHAR(120) NOT NULL,
  created_on DATE NOT NULL
);
COMMENT ON TABLE accounts IS 'One row per account; email is lowercase but not unique';
