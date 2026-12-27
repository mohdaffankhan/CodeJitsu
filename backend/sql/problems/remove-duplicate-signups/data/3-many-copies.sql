-- One address submitted many times, ids out of insertion order.
INSERT INTO newsletter_signups (id, email, signed_up_on) VALUES
  (40, 'hal@mail.com', '2025-04-04'),
  (22, 'hal@mail.com', '2025-04-02'),
  (35, 'hal@mail.com', '2025-04-03'),
  (21, 'ivy@post.io', '2025-04-01'),
  (50, 'hal@mail.com', '2025-04-05'),
  (23, 'jo@inbox.dev', '2025-04-06');
