// ─── Database Row Types ───────────────────────────────────────

export type Plan = "free" | "pro" | "enterprise";
export type GrantSource = "ntis" | "bizinfo" | "iris" | "manual";
export type GrantStatus = "open" | "closed" | "upcoming";
export type NotifyChannel = "email" | "kakao";
export type UserRole = "owner" | "admin" | "member";
export type CollectorStatus = "running" | "success" | "error";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  alert_limit: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  org_id: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface Grant {
  id: string;
  source: GrantSource;
  source_id: string | null;
  title: string;
  agency: string;
  description: string | null;
  budget: number | null;
  budget_text: string | null;
  category: string | null;
  region: string | null;
  target: string | null;
  start_date: string | null;
  end_date: string | null;
  url: string | null;
  status: GrantStatus;
  raw_data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface AlertRule {
  id: string;
  user_id: string;
  org_id: string | null;
  name: string;
  keyword: string | null;
  agency: string | null;
  budget_min: number | null;
  budget_max: number | null;
  category: string | null;
  region: string | null;
  notify_email: boolean;
  notify_kakao: boolean;
  is_enabled: boolean;
  last_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AlertNotification {
  id: string;
  rule_id: string;
  user_id: string;
  grant_id: string;
  channel: NotifyChannel;
  sent_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  org_id: string;
  grant_id: string;
  note: string | null;
  created_at: string;
  // joined
  grants?: Grant;
}

export interface CollectorLog {
  id: string;
  source: GrantSource;
  started_at: string;
  finished_at: string | null;
  total_fetched: number;
  new_grants: number;
  updated_grants: number;
  status: CollectorStatus;
  error_message: string | null;
}

// ─── API Request / Response Types ────────────────────────────

export interface GrantSearchParams {
  keyword?: string;
  agency?: string;
  budget_min?: number;
  budget_max?: number;
  category?: string;
  region?: string;
  status?: GrantStatus;
  end_before?: string;       // ISO date
  page?: number;
  per_page?: number;
  sort?: "created_at" | "end_date" | "budget";
  order?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface AlertRulePayload {
  name: string;
  keyword?: string;
  agency?: string;
  budget_min?: number;
  budget_max?: number;
  category?: string;
  region?: string;
  notify_email?: boolean;
  notify_kakao?: boolean;
  is_enabled?: boolean;
}

// ─── Dashboard Stats ──────────────────────────────────────────

export interface DashboardStats {
  total_grants: number;
  open_grants: number;
  upcoming_grants: number;
  closing_soon: number;         // end_date within 7 days
  my_favorites: number;
  my_alerts: number;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface MonthlyGrantStat {
  month: string;
  count: number;
  avg_budget: number;
}

export interface BudgetRangeStat {
  range: string;
  count: number;
}

// ─── Collector Raw Data ───────────────────────────────────────

export interface RawGrantData {
  source: GrantSource;
  source_id: string;
  title: string;
  agency: string;
  description?: string;
  budget?: number;
  budget_text?: string;
  category?: string;
  region?: string;
  target?: string;
  start_date?: string;
  end_date?: string;
  url?: string;
}
