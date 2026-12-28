-- The lowest id is not always the earliest date: keep by id, as asked.
INSERT INTO newsletter_signups (id, email, signed_up_on) VALUES
  (10, 'eli@mail.com', '2025-03-20'),
  (11, 'fay@post.io', '2025-03-02'),
  (12, 'eli@mail.com', '2025-03-01'),
  (13, 'gil@inbox.dev', '2025-03-03'),
  (14, 'fay@post.io', '2025-03-01');
