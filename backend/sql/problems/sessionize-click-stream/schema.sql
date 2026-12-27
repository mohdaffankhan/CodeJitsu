CREATE TABLE clicks (
  id         INT PRIMARY KEY,
  user_id    INT NOT NULL,
  clicked_at TIMESTAMP NOT NULL,
  page       VARCHAR(40) NOT NULL
);
COMMENT ON TABLE clicks IS 'Raw click stream from the website, one row per page view';
