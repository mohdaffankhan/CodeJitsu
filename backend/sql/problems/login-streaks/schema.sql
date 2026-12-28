CREATE TABLE logins (
  user_id    INT NOT NULL,
  login_date DATE NOT NULL
);
COMMENT ON TABLE logins IS 'One row per login; a user can log in several times a day';
