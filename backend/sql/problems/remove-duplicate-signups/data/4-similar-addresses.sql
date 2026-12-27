-- Addresses that only look alike are different and must be kept.
INSERT INTO newsletter_signups (id, email, signed_up_on) VALUES
  (1, 'kim@mail.com', '2025-05-01'),
  (2, 'kim@mail.co', '2025-05-01'),
  (3, 'kim1@mail.com', '2025-05-02'),
  (4, 'kim@mail.com', '2025-05-03'),
  (5, 'lu@post.io', '2025-05-04');
