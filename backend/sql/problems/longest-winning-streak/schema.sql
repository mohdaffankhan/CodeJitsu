CREATE TABLE players (
  id   INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL
);

CREATE TABLE games (
  id        INT PRIMARY KEY,
  player_id INT NOT NULL REFERENCES players(id),
  played_at TIMESTAMP NOT NULL,
  result    CHAR(1) NOT NULL CHECK (result IN ('W', 'L', 'D'))
);
COMMENT ON TABLE games IS 'One row per game a player finished: W = win, L = loss, D = draw';
COMMENT ON COLUMN games.id IS 'Not in chronological order';
