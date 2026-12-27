-- A four-level tree and a product in a top-level category.
INSERT INTO categories (id, name, parent_id) VALUES
  (1, 'Outdoors', NULL),
  (2, 'Camping', 1),
  (3, 'Tents', 2),
  (4, 'Ultralight', 3),
  (5, 'Cooking', 2),
  (6, 'Gift Cards', NULL),
  (7, 'Climbing', 1);
INSERT INTO products (id, name, category_id, price, stock, discontinued) VALUES
  (1, 'Featherlite 1P', 4, 389.00, 4, FALSE),
  (2, 'Family Dome 6P', 3, 259.00, 2, FALSE),
  (3, 'Camp Stove', 5, 49.99, 12, FALSE),
  (4, 'Gift Card 50', 6, 50.00, 100, FALSE),
  (5, 'Chalk Bag', 7, 14.50, 30, FALSE),
  (6, 'Trail Lantern', 2, 24.00, 0, TRUE);
