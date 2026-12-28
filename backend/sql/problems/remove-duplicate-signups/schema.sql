CREATE TABLE newsletter_signups (
  id           SERIAL PRIMARY KEY,
  email        VARCHAR(120) NOT NULL,
  signed_up_on DATE NOT NULL
);
COMMENT ON TABLE newsletter_signups IS 'Newsletter subscriptions; email is lowercase but was never made unique';
