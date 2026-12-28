CREATE TABLE inventory (
  sku  VARCHAR(20) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  qty  INT NOT NULL CHECK (qty >= 0)
);
COMMENT ON TABLE inventory IS 'Units on hand per stock-keeping unit';

CREATE TABLE deliveries (
  id   INT PRIMARY KEY,
  sku  VARCHAR(20) NOT NULL,
  name VARCHAR(80) NOT NULL,
  qty  INT NOT NULL CHECK (qty > 0)
);
COMMENT ON TABLE deliveries IS 'Boxes received today; the same sku can arrive in several deliveries';
COMMENT ON COLUMN deliveries.name IS 'Product name, identical for every delivery of the same sku';
