SELECT r.ride_date,
       ROUND(AVG(CASE WHEN r.status = 'completed' THEN 0 ELSE 1 END), 2) AS cancellation_rate
FROM rides r
JOIN users rider  ON rider.id = r.rider_id
JOIN users driver ON driver.id = r.driver_id
WHERE NOT rider.is_banned
  AND NOT driver.is_banned
GROUP BY r.ride_date
ORDER BY r.ride_date;
