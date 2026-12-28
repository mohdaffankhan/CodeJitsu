-- One address used by many accounts, plus a pair.
INSERT INTO accounts (id, username, email, created_on) VALUES
  (1, 'bot1', 'spam@inbox.dev', '2025-05-01'),
  (2, 'bot2', 'spam@inbox.dev', '2025-05-01'),
  (3, 'bot3', 'spam@inbox.dev', '2025-05-01'),
  (4, 'bot4', 'spam@inbox.dev', '2025-05-01'),
  (5, 'bot5', 'spam@inbox.dev', '2025-05-02'),
  (6, 'ines', 'ines@mail.com', '2025-05-03'),
  (7, 'ines_r', 'ines@mail.com', '2025-05-07'),
  (8, 'wu', 'wu@post.io', '2025-05-09');
