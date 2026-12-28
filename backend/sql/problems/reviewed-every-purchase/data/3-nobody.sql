-- Nobody qualifies: one review missing each, and a customer with only reviews.

INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2024-01-01', NULL),
  (2, 'Raj Varma', 'raj.varma@mail.com', NULL, 'India', '2024-01-02', NULL),
  (3, 'Eva Novak', 'eva.novak@mail.com', 'Prague', 'Czechia', '2024-01-03', NULL);
INSERT INTO categories (id, name, parent_id) VALUES (1, 'Electronics', NULL), (2, 'Books', NULL), (3, 'Home', NULL);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Zen Earbuds', 1, 79.99, 20, FALSE),
  (2, 'SQL Basics', 2, 39.99, 15, FALSE),
  (3, 'Tea Kettle', 3, 34.99, 8, FALSE),
  (4, 'Ronin Road', 2, 12.99, 30, FALSE),
  (5, 'Wireless Mouse', 1, 29.99, 0, TRUE);

INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-03-01', 'delivered', '2024-03-03'),
  (2, 2, '2024-03-02', 'delivered', '2024-03-04');
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 79.99), (1, 3, 1, 34.99),
  (2, 4, 1, 12.99);
INSERT INTO reviews (id, product_id, customer_id, rating, review_date, comment) VALUES
  (1, 1, 1, 5, '2024-03-10', NULL),
  (2, 2, 3, 4, '2024-03-11', NULL),
  (3, 1, 3, 4, '2024-03-12', NULL);
