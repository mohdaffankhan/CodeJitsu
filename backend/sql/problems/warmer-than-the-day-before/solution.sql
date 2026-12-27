SELECT t.reading_date
FROM daily_temps t
JOIN daily_temps y ON y.reading_date = t.reading_date - 1
WHERE t.temp_c > y.temp_c
ORDER BY t.reading_date;
