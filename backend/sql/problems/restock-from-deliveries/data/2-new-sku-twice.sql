-- A brand-new sku arrives in three deliveries.
INSERT INTO inventory (sku, name, qty) VALUES
  ('BLT-010', 'Black Belt', 3),
  ('HG-01', 'Head Guard', 7);
INSERT INTO deliveries (id, sku, name, qty) VALUES
  (1, 'TAPE-1', 'Finger Tape', 20),
  (2, 'TAPE-1', 'Finger Tape', 30),
  (3, 'HG-01', 'Head Guard', 1),
  (4, 'TAPE-1', 'Finger Tape', 5);
