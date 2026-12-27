CREATE TABLE users (
  id        INT PRIMARY KEY,
  name      VARCHAR(60) NOT NULL,
  role      VARCHAR(10) NOT NULL CHECK (role IN ('rider', 'driver')),
  is_banned BOOLEAN NOT NULL
);
COMMENT ON TABLE users IS 'Riders and drivers of a ride-hailing app';

CREATE TABLE rides (
  id        INT PRIMARY KEY,
  rider_id  INT NOT NULL REFERENCES users(id),
  driver_id INT NOT NULL REFERENCES users(id),
  ride_date DATE NOT NULL,
  status    VARCHAR(20) NOT NULL CHECK (status IN ('completed', 'cancelled_by_rider', 'cancelled_by_driver'))
);
COMMENT ON TABLE rides IS 'Every ride that was booked, with how it ended';
