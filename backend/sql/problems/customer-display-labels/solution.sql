SELECT id,
       UPPER(name) AS display_name,
       COALESCE(city, 'Unknown') || ', ' || country AS location,
       LENGTH(name) AS name_length
FROM customers;
