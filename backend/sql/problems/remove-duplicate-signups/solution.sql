DELETE FROM newsletter_signups a
USING newsletter_signups b
WHERE a.email = b.email
  AND a.id > b.id;
