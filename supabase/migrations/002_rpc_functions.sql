-- ============================================================
-- GrantSight — RPC Functions for Dashboard Stats
-- ============================================================

-- 기술분야별 과제 수
CREATE OR REPLACE FUNCTION get_grants_by_category()
RETURNS TABLE (category TEXT, count BIGINT) AS $$
  SELECT category, COUNT(*) AS count
  FROM grants
  WHERE category IS NOT NULL AND status = 'open'
  GROUP BY category
  ORDER BY count DESC
  LIMIT 10;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- 월별 과제 수
CREATE OR REPLACE FUNCTION get_monthly_grants()
RETURNS TABLE (
  month TEXT,
  count BIGINT,
  avg_budget NUMERIC
) AS $$
  SELECT
    TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS month,
    COUNT(*) AS count,
    AVG(budget)::NUMERIC AS avg_budget
  FROM grants
  GROUP BY DATE_TRUNC('month', created_at)
  ORDER BY DATE_TRUNC('month', created_at) DESC
  LIMIT 12;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- 소스별 과제 수
CREATE OR REPLACE FUNCTION get_grants_by_source()
RETURNS TABLE (source TEXT, count BIGINT) AS $$
  SELECT source, COUNT(*) AS count
  FROM grants
  GROUP BY source
  ORDER BY count DESC;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;
