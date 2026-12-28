CREATE TABLE daily_temps (
  reading_date DATE PRIMARY KEY,
  temp_c       NUMERIC(4, 1) NOT NULL
);
COMMENT ON TABLE daily_temps IS 'At most one reading per day; days when the station was offline are missing';
