-- 1 Ana: bought 1 and 2, reviewed 1 twice and 4 (never bought) -> no (counts match, but 2 is unreviewed)
-- 2 Raj: bought 3 in three orders, one review -> yes
-- 3 Eva: bought 2 and 4, reviewed both twice -> yes
-- 4 Leo: bought 5, no reviews at all -> no

INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2024-01-01', NULL),
  (2, 'Raj Varma', 'raj.varma@mail.com', NULL, 'India', '2024-01-02', NULL),
  (3, 'Eva Novak', 'eva.novak@mail.com', 'Prague', 'Czechia', '2024-01-03', NULL),
  (4, 'Leo Brandt', 'leo.brandt@mail.com', 'Hamburg', 'Germany', '2024-01-04', NULL);
INSERT INTO categories (id, name, parent_id) VALUES (1, 'Electronics', NULL), (2, 'Books', NULL), (3, 'Home', NULL);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Zen Earbuds', 1, 79.99, 20, FALSE),
  (2, 'SQL Basics', 2, 39.99, 15, FALSE),
  (3, 'Tea Kettle', 3, 34.99, 8, FALSE),
  (4, 'Ronin Road', 2, 12.99, 30, FALSE),
  (5, 'Wireless Mouse', 1, 29.99, 0, TRUE);

INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-03-01', 'delivered', '2024-03-03'),
  (2, 2, '2024-03-02', 'delivered', '2024-03-04'),
  (3, 2, '2024-04-02', 'delivered', '2024-04-04'),
  (4, 2, '2024-05-02', 'shipped', '2024-05-03'),
  (5, 3, '2024-03-08', 'delivered', '2024-03-09'),
  (6, 4, '2024-03-09', 'pending', NULL);
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 79.99), (1, 2, 1, 39.99),
  (2, 3, 1, 34.99), (3, 3, 1, 34.99), (4, 3, 2, 31.49),
  (5, 2, 1, 39.99), (5, 4, 1, 12.99),
  (6, 5, 1, 29.99);
INSERT INTO reviews (id, product_id, customer_id, rating, review_date, comment) VALUES
  (1, 1, 1, 5, '2024-03-10', NULL),
  (2, 1, 1, 2, '2024-05-10', 'Left earbud died.'),
  (3, 4, 1, 4, '2024-03-12', NULL),
  (4, 3, 2, 5, '2024-03-15', 'Boils fast.'),
  (5, 2, 3, 4, '2024-03-20', NULL),
  (6, 2, 3, 5, '2024-04-20', 'Second read, even better.'),
  (7, 4, 3, 4, '2024-03-21', NULL),
  (8, 4, 3, 3, '2024-04-21', NULL);
