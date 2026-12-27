-- Addresses that differ by one character are different emails.
INSERT INTO accounts (id, username, email, created_on) VALUES
  (1, 'lee1', 'lee@mail.com', '2025-04-01'),
  (2, 'lee2', 'lee@mail.co', '2025-04-02'),
  (3, 'lee3', 'lee1@mail.com', '2025-04-03'),
  (4, 'lee4', 'lee@mail.com', '2025-04-04'),
  (5, 'zed', 'zed@post.io', '2025-04-05'),
  (6, 'zed_b', 'zed@post.io', '2025-04-06');
