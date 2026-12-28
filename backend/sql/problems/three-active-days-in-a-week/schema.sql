CREATE TABLE events (
  id         INT PRIMARY KEY,
  user_id    INT NOT NULL,
  event_time TIMESTAMP NOT NULL,
  event_type VARCHAR(20) NOT NULL
);
COMMENT ON TABLE events IS 'Product analytics: one row per user action';
