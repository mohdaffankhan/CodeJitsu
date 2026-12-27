-- Values exactly on bucket boundaries, an order with no line items, a gap of
-- empty buckets, and a maximum that sits exactly on a boundary.
INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2024-01-02', NULL),
  (2, 'Raj Varma', 'raj.varma@mail.com', NULL, 'India', '2024-02-10', 1);
INSERT INTO categories (id, name, parent_id) VALUES (1, 'Electronics', NULL), (2, 'Books', NULL);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Studio Monitor', 1, 1000.00, 5, FALSE),
  (2, 'Pocket Guide', 2, 9.99, 50, FALSE),
  (3, 'Field Recorder', 1, 499.99, 8, FALSE);
INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-03-01', 'delivered', '2024-03-03'),
  (2, 1, '2024-03-05', 'cancelled', NULL),
  (3, 2, '2024-04-11', 'shipped', '2024-04-12'),
  (4, 2, '2024-04-20', 'pending', NULL),
  (5, 1, '2024-05-02', 'delivered', '2024-05-04'),
  (6, 2, '2024-06-09', 'pending', NULL);
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 1000.00),
  (2, 3, 2, 499.99), (2, 2, 1, 9.99),
  (3, 2, 1, 9.99),
  (4, 1, 4, 1000.00),
  (5, 3, 2, 499.99);
