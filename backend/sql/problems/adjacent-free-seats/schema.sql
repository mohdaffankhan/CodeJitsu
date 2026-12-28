CREATE TABLE seats (
  seat_id INT PRIMARY KEY,
  is_free BOOLEAN NOT NULL
);
COMMENT ON TABLE seats IS 'One cinema row; missing ids are aisles, so seats on either side are not neighbours';
