-- Every delivery is for a known sku; untouched rows must stay as they are.
INSERT INTO inventory (sku, name, qty) VALUES
  ('A-1', 'Jump Rope', 1),
  ('B-2', 'Yoga Mat', 2),
  ('C-3', 'Foam Roller', 3);
INSERT INTO deliveries (id, sku, name, qty) VALUES
  (1, 'C-3', 'Foam Roller', 100),
  (2, 'A-1', 'Jump Rope', 1);
