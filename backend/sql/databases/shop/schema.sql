-- Dojo Supply Co.: a small online store.

CREATE TABLE customers (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  city        VARCHAR(60),
  country     VARCHAR(60) NOT NULL,
  signup_date DATE NOT NULL,
  referred_by INT REFERENCES customers(id)
);
COMMENT ON TABLE customers IS 'People who have an account in the store';
COMMENT ON COLUMN customers.city IS 'May be NULL when the customer skipped it';
COMMENT ON COLUMN customers.referred_by IS 'The customer who referred them, if any';

CREATE TABLE categories (
  id        SERIAL PRIMARY KEY,
  name      VARCHAR(60) NOT NULL UNIQUE,
  parent_id INT REFERENCES categories(id)
);
COMMENT ON TABLE categories IS 'Product categories; parent_id builds a tree';

CREATE TABLE products (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  category_id  INT NOT NULL REFERENCES categories(id),
  price        NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock        INT NOT NULL DEFAULT 0,
  discontinued BOOLEAN NOT NULL DEFAULT FALSE
);
COMMENT ON TABLE products IS 'Everything the store sells';
COMMENT ON COLUMN products.price IS 'Current list price in USD';

CREATE TABLE orders (
  id           SERIAL PRIMARY KEY,
  customer_id  INT NOT NULL REFERENCES customers(id),
  order_date   DATE NOT NULL,
  status       VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled')),
  shipped_date DATE
);
COMMENT ON TABLE orders IS 'One row per checkout';
COMMENT ON COLUMN orders.shipped_date IS 'NULL until the order ships';

CREATE TABLE order_items (
  order_id   INT NOT NULL REFERENCES orders(id),
  product_id INT NOT NULL REFERENCES products(id),
  quantity   INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
COMMENT ON TABLE order_items IS 'Line items of each order';
COMMENT ON COLUMN order_items.unit_price IS 'Price paid per unit at checkout (may differ from the current price)';

CREATE TABLE reviews (
  id          SERIAL PRIMARY KEY,
  product_id  INT NOT NULL REFERENCES products(id),
  customer_id INT NOT NULL REFERENCES customers(id),
  rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_date DATE NOT NULL,
  comment     TEXT
);
COMMENT ON TABLE reviews IS 'Product ratings from 1 to 5 stars';
