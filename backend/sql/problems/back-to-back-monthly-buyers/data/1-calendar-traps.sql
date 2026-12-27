-- 1: Dec -> Jan across the year (qualifies)
-- 2: Jan 31 -> Mar 1, only 30 days apart but February is skipped (no)
-- 3: Jan 31 -> Feb 1, one day apart (qualifies)
-- 4: March 2024 and April 2025, same month numbers a year apart (no)
-- 5: two orders in the same month, plus a cancelled one next month (no)
-- 6: never ordered (no)
INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2023-01-02', NULL),
  (2, 'Raj Varma', 'raj.varma@mail.com', NULL, 'India', '2023-02-10', NULL),
  (3, 'Eva Novak', 'eva.novak@mail.com', 'Prague', 'Czechia', '2023-03-15', 1),
  (4, 'Leo Brandt', 'leo.brandt@mail.com', 'Hamburg', 'Germany', '2023-04-01', NULL),
  (5, 'Mai Tran', 'mai.tran@mail.com', 'Hanoi', 'Vietnam', '2023-05-20', 2),
  (6, 'Ike Obi', 'ike.obi@mail.com', 'Lagos', 'Nigeria', '2023-06-30', NULL);
INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-12-20', 'delivered', '2024-12-22'),
  (2, 1, '2025-01-03', 'shipped', '2025-01-04'),
  (3, 2, '2024-01-31', 'delivered', '2024-02-02'),
  (4, 2, '2024-03-01', 'delivered', '2024-03-03'),
  (5, 3, '2024-01-31', 'delivered', '2024-02-01'),
  (6, 3, '2024-02-01', 'pending', NULL),
  (7, 4, '2024-03-10', 'delivered', '2024-03-12'),
  (8, 4, '2025-04-10', 'delivered', '2025-04-12'),
  (9, 5, '2024-06-02', 'delivered', '2024-06-04'),
  (10, 5, '2024-06-28', 'delivered', '2024-06-30'),
  (11, 5, '2024-07-05', 'cancelled', NULL);
