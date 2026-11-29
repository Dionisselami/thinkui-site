-- Metric queries for experiment uizze_pricing.
-- Run read-only:  sudo python3 -c "import sqlite3; print(open('queries.sql').read())"
--   sqlite3 "file:/var/lib/thinkui/thinkui.db?mode=ro" < queries.sql

-- Visitors exposed (denominator), including people who never signed up.
SELECT arm, COUNT(*) AS visitors
FROM experiments
WHERE name = 'uizze_pricing' AND user_id LIKE 'v:%'
GROUP BY arm;

-- Checkout starts (unique users who opened Polar checkout).
SELECT e.arm, COUNT(DISTINCT ev.user_id) AS checkout_users
FROM experiments e
JOIN events ev ON ev.user_id = e.user_id AND ev.kind = 'experiment.checkout'
WHERE e.name = 'uizze_pricing'
GROUP BY e.arm;

-- First paid conversions (numerator). Users only; bind happens at signup.
SELECT e.arm, COUNT(DISTINCT ev.user_id) AS paid_users
FROM experiments e
JOIN events ev ON ev.user_id = e.user_id AND ev.kind = 'experiment.paid'
WHERE e.name = 'uizze_pricing' AND e.user_id NOT LIKE 'v:%'
GROUP BY e.arm;

-- Conversion rate in one view (visitors vs paid).
SELECT v.arm,
       v.visitors,
       COALESCE(c.checkout_users, 0) AS checkout_users,
       COALESCE(p.paid_users, 0) AS paid_users,
       ROUND(100.0 * COALESCE(p.paid_users, 0) / v.visitors, 2) AS paid_pct
FROM (
  SELECT arm, COUNT(*) AS visitors
  FROM experiments WHERE name='uizze_pricing' AND user_id LIKE 'v:%'
  GROUP BY arm
) v
LEFT JOIN (
  SELECT e.arm, COUNT(DISTINCT ev.user_id) AS checkout_users
  FROM experiments e
  JOIN events ev ON ev.user_id = e.user_id AND ev.kind = 'experiment.checkout'
  WHERE e.name='uizze_pricing' GROUP BY e.arm
) c ON c.arm = v.arm
LEFT JOIN (
  SELECT e.arm, COUNT(DISTINCT ev.user_id) AS paid_users
  FROM experiments e
  JOIN events ev ON ev.user_id = e.user_id AND ev.kind = 'experiment.paid'
  WHERE e.name='uizze_pricing' AND e.user_id NOT LIKE 'v:%'
  GROUP BY e.arm
) p ON p.arm = v.arm;

-- First-paid revenue (cents live in events.detail after the last colon).
SELECT e.arm,
       COUNT(*) AS first_paid,
       SUM(CAST(replace(ev.detail, rtrim(ev.detail, '0123456789'), '') AS INTEGER)) AS cents
FROM experiments e
JOIN events ev ON ev.user_id = e.user_id AND ev.kind = 'experiment.paid'
WHERE e.name = 'uizze_pricing' AND e.user_id NOT LIKE 'v:%'
GROUP BY e.arm;
