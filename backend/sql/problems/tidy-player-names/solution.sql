UPDATE players
SET first_name = INITCAP(TRIM(first_name)),
    last_name  = INITCAP(TRIM(last_name));
