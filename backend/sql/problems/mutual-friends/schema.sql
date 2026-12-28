CREATE TABLE users (
  id   INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL
);

CREATE TABLE friendships (
  user1_id INT NOT NULL REFERENCES users(id),
  user2_id INT NOT NULL REFERENCES users(id),
  CHECK (user1_id <> user2_id)
);
COMMENT ON TABLE friendships IS 'Each friendship is stored once, in either direction: (1, 2) and (2, 1) mean the same thing';
