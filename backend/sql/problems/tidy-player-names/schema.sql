CREATE TABLE players (
  id         SERIAL PRIMARY KEY,
  first_name VARCHAR(40) NOT NULL,
  last_name  VARCHAR(40) NOT NULL,
  team       VARCHAR(40) NOT NULL
);
COMMENT ON TABLE players IS 'Club roster; names were entered by hand';
