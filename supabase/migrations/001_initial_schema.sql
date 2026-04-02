-- ============================================================
-- GrantSight — Initial Database Schema
-- Supabase / PostgreSQL  (RLS Multi-tenant)
-- ============================================================

-- ─── Extensions ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";   -- full-text similarity search

-- ─── Organizations (Multi-tenant root) ──────────────────────
CREATE TABLE organizations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  plan          TEXT NOT NULL DEFAULT 'free'
                  CHECK (plan IN ('free', 'pro', 'enterprise')),
  alert_limit   INTEGER NOT NULL DEFAULT 3,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Profiles (extends auth.users) ──────────────────────────
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  org_id        UUID REFERENCES organizations(id) ON DELETE SET NULL,
  full_name     TEXT,
  avatar_url    TEXT,
  role          TEXT NOT NULL DEFAULT 'member'
                  CHECK (role IN ('owner', 'admin', 'member')),
  email         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Grants ──────────────────────────────────────────────────
CREATE TABLE grants (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source        TEXT NOT NULL CHECK (source IN ('ntis', 'bizinfo', 'iris', 'manual')),
  source_id     TEXT,                          -- external ID from source
  title         TEXT NOT NULL,
  agency        TEXT NOT NULL,
  description   TEXT,
  budget        BIGINT,                         -- 지원금 (원 단위)
  budget_text   TEXT,                           -- 원문 표기 e.g "최대 5천만원"
  category      TEXT,                           -- 기술분야 / 사업분야
  region        TEXT,                           -- 지역
  target        TEXT,                           -- 지원 대상
  start_date    DATE,
  end_date      DATE,
  url           TEXT,
  status        TEXT NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open', 'closed', 'upcoming')),
  raw_data      JSONB,                          -- 원본 데이터 보관
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source, source_id)
);

CREATE INDEX idx_grants_end_date    ON grants (end_date);
CREATE INDEX idx_grants_category    ON grants (category);
CREATE INDEX idx_grants_region      ON grants (region);
CREATE INDEX idx_grants_status      ON grants (status);
CREATE INDEX idx_grants_agency      ON grants (agency);
CREATE INDEX idx_grants_budget      ON grants (budget);
CREATE INDEX idx_grants_title_trgm  ON grants USING GIN (title gin_trgm_ops);
CREATE INDEX idx_grants_created_at  ON grants (created_at DESC);

-- ─── Alert Rules ─────────────────────────────────────────────
CREATE TABLE alert_rules (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  keyword       TEXT,                           -- 키워드 (ILIKE 검색)
  agency        TEXT,
  budget_min    BIGINT,
  budget_max    BIGINT,
  category      TEXT,
  region        TEXT,
  notify_email  BOOLEAN NOT NULL DEFAULT TRUE,
  notify_kakao  BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  last_run_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alert_rules_user_id ON alert_rules (user_id);
CREATE INDEX idx_alert_rules_org_id  ON alert_rules (org_id);
CREATE INDEX idx_alert_rules_enabled ON alert_rules (is_enabled) WHERE is_enabled = TRUE;

-- ─── Alert Notifications (발송 이력) ─────────────────────────
CREATE TABLE alert_notifications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rule_id       UUID NOT NULL REFERENCES alert_rules(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  grant_id      UUID NOT NULL REFERENCES grants(id) ON DELETE CASCADE,
  channel       TEXT NOT NULL CHECK (channel IN ('email', 'kakao')),
  sent_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (rule_id, grant_id, channel)
);

CREATE INDEX idx_alert_notifs_rule_id ON alert_notifications (rule_id);
CREATE INDEX idx_alert_notifs_user_id ON alert_notifications (user_id);

-- ─── Favorites ───────────────────────────────────────────────
CREATE TABLE favorites (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grant_id      UUID NOT NULL REFERENCES grants(id) ON DELETE CASCADE,
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, grant_id)
);

CREATE INDEX idx_favorites_user_id  ON favorites (user_id);
CREATE INDEX idx_favorites_org_id   ON favorites (org_id);
CREATE INDEX idx_favorites_grant_id ON favorites (grant_id);

-- ─── Collector Logs ──────────────────────────────────────────
CREATE TABLE collector_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source        TEXT NOT NULL,
  started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at   TIMESTAMPTZ,
  total_fetched INTEGER DEFAULT 0,
  new_grants    INTEGER DEFAULT 0,
  updated_grants INTEGER DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'running'
                  CHECK (status IN ('running', 'success', 'error')),
  error_message TEXT
);

-- ─── Row Level Security ──────────────────────────────────────

ALTER TABLE organizations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE grants               ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_rules          ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_notifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites            ENABLE ROW LEVEL SECURITY;
ALTER TABLE collector_logs       ENABLE ROW LEVEL SECURITY;

-- organizations: members can read their own org
CREATE POLICY "org_select" ON organizations
  FOR SELECT USING (
    id IN (
      SELECT org_id FROM profiles WHERE id = auth.uid()
    )
  );

-- profiles: users manage own profile
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- grants: any authenticated user can read
CREATE POLICY "grants_select_all" ON grants
  FOR SELECT USING (auth.role() = 'authenticated');

-- alert_rules: user scoped
CREATE POLICY "alert_rules_select" ON alert_rules
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "alert_rules_insert" ON alert_rules
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "alert_rules_update" ON alert_rules
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "alert_rules_delete" ON alert_rules
  FOR DELETE USING (user_id = auth.uid());

-- alert_notifications: user scoped (read only)
CREATE POLICY "alert_notifs_select" ON alert_notifications
  FOR SELECT USING (user_id = auth.uid());

-- favorites: user scoped
CREATE POLICY "favorites_select" ON favorites
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "favorites_insert" ON favorites
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "favorites_delete" ON favorites
  FOR DELETE USING (user_id = auth.uid());

-- collector_logs: read-only for authenticated users
CREATE POLICY "collector_logs_select" ON collector_logs
  FOR SELECT USING (auth.role() = 'authenticated');

-- ─── Triggers: updated_at auto-update ────────────────────────
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_grants_updated_at
  BEFORE UPDATE ON grants
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_alert_rules_updated_at
  BEFORE UPDATE ON alert_rules
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ─── Trigger: auto-create profile on signup ──────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Views ───────────────────────────────────────────────────
CREATE OR REPLACE VIEW grant_stats AS
SELECT
  category,
  region,
  COUNT(*)                                   AS total_count,
  COUNT(*) FILTER (WHERE status = 'open')    AS open_count,
  AVG(budget)                                AS avg_budget,
  MAX(budget)                                AS max_budget,
  MIN(budget)                                AS min_budget
FROM grants
GROUP BY category, region;

CREATE OR REPLACE VIEW monthly_grants AS
SELECT
  DATE_TRUNC('month', created_at) AS month,
  source,
  COUNT(*)                        AS grant_count,
  AVG(budget)                     AS avg_budget
FROM grants
GROUP BY month, source
ORDER BY month DESC;
