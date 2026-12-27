-- 1 Ana: bought 1 (twice) and 2, reviewed both -> yes
-- 2 Raj: bought 1 and 3, reviewed only 1 -> no
-- 3 Eva: 2 only in a cancelled order, bought 4 and reviewed it -> yes
-- 4 Leo: no orders but a review -> no
-- 5 Mai: bought 3, reviewed 3 and 5 -> yes
-- 6 Ike: bought 1, 2, 3, reviewed 1 and 2 -> no
-- 7 Zoe: only a cancelled order -> no

INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2024-01-01', NULL),
  (2, 'Raj Varma', 'raj.varma@mail.com', NULL, 'India', '2024-01-02', NULL),
  (3, 'Eva Novak', 'eva.novak@mail.com', 'Prague', 'Czechia', '2024-01-03', NULL),
  (4, 'Leo Brandt', 'leo.brandt@mail.com', 'Hamburg', 'Germany', '2024-01-04', NULL),
  (5, 'Mai Tran', 'mai.tran@mail.com', 'Hanoi', 'Vietnam', '2024-01-05', NULL),
  (6, 'Ike Obi', 'ike.obi@mail.com', 'Lagos', 'Nigeria', '2024-01-06', NULL),
  (7, 'Zoe Hart', 'zoe.hart@mail.com', 'Leeds', 'UK', '2024-01-07', NULL);
INSERT INTO categories (id, name, parent_id) VALUES (1, 'Electronics', NULL), (2, 'Books', NULL), (3, 'Home', NULL);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Zen Earbuds', 1, 79.99, 20, FALSE),
  (2, 'SQL Basics', 2, 39.99, 15, FALSE),
  (3, 'Tea Kettle', 3, 34.99, 8, FALSE),
  (4, 'Ronin Road', 2, 12.99, 30, FALSE),
  (5, 'Wireless Mouse', 1, 29.99, 0, TRUE);

INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-03-01', 'delivered', '2024-03-03'),
  (2, 1, '2024-04-12', 'shipped', '2024-04-13'),
  (3, 2, '2024-03-05', 'delivered', '2024-03-07'),
  (4, 3, '2024-03-09', 'cancelled', NULL),
  (5, 3, '2024-05-20', 'pending', NULL),
  (6, 5, '2024-06-02', 'delivered', '2024-06-04'),
  (7, 6, '2024-06-15', 'delivered', '2024-06-16'),
  (8, 6, '2024-07-01', 'shipped', '2024-07-02'),
  (9, 7, '2024-07-04', 'cancelled', NULL);
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 79.99), (1, 2, 2, 39.99),
  (2, 1, 1, 71.99),
  (3, 1, 1, 79.99), (3, 3, 1, 34.99),
  (4, 2, 1, 39.99),
  (5, 4, 3, 12.99),
  (6, 3, 1, 34.99),
  (7, 1, 1, 79.99), (7, 2, 1, 39.99),
  (8, 3, 2, 34.99),
  (9, 5, 1, 29.99);
INSERT INTO reviews (id, product_id, customer_id, rating, review_date, comment) VALUES
  (1, 1, 1, 5, '2024-03-10', 'Great sound.'),
  (2, 2, 1, 4, '2024-03-11', NULL),
  (3, 1, 2, 3, '2024-03-15', 'Fine.'),
  (4, 4, 3, 5, '2024-05-30', 'Loved it.'),
  (5, 1, 4, 2, '2024-04-01', 'Borrowed a friend''s pair.'),
  (6, 3, 5, 4, '2024-06-10', NULL),
  (7, 5, 5, 1, '2024-06-11', 'Never arrived.'),
  (8, 1, 6, 5, '2024-06-20', NULL),
  (9, 2, 6, 4, '2024-06-21', 'Clear and short.');
