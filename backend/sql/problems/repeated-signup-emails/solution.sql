SELECT email, COUNT(*) AS account_count
FROM accounts
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email;
