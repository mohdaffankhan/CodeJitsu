-- Every order is small: only the first bucket exists.
INSERT INTO customers (id, name, email, city, country, signup_date, referred_by) VALUES
  (1, 'Ana Lima', 'ana.lima@mail.com', 'Lisbon', 'Portugal', '2024-01-02', NULL);
INSERT INTO categories (id, name, parent_id) VALUES (1, 'Books', NULL);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Pocket Guide', 1, 9.99, 50, FALSE), (2, 'Atlas', 1, 45.00, 10, FALSE);
INSERT INTO orders (id, customer_id, order_date, status, shipped_date) VALUES
  (1, 1, '2024-03-01', 'delivered', '2024-03-03'),
  (2, 1, '2024-03-09', 'shipped', '2024-03-10');
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 3, 9.99), (1, 2, 1, 45.00), (2, 2, 2, 40.50);
