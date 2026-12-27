CREATE TABLE seats (
  id      INT PRIMARY KEY,
  student VARCHAR(60) NOT NULL
);
COMMENT ON TABLE seats IS 'Seat numbers in a classroom; ids are consecutive and start at 1';
