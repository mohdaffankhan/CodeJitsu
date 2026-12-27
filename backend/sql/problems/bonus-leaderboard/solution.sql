SELECT first_name, last_name, bonus_pct, salary
FROM employees
ORDER BY bonus_pct DESC NULLS LAST, salary DESC, last_name, first_name;
