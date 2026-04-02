import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { formatDate, getPlanLabel } from "@/lib/utils";
import { User, Building2, CreditCard, Calendar } from "lucide-react";

type OrgData = { name: string; plan: string; alert_limit: number; slug: string } | null;
type ProfileWithOrg = { full_name: string | null; email: string | null; role: string | null; created_at: string; organizations: OrgData } | null;

export const metadata = { title: "설정" };

const PLAN_FEATURES: Record<string, { alerts: number; features: string[] }> = {
  free: {
    alerts: 3,
    features: ["알림 3개", "기본 검색", "즐겨찾기"],
  },
  pro: {
    alerts: 50,
    features: ["알림 50개", "고급 검색", "즐겨찾기", "이메일 알림", "카카오톡 알림"],
  },
  enterprise: {
    alerts: Infinity,
    features: ["알림 무제한", "전체 기능", "API 액세스", "전담 지원"],
  },
};

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, organizations(*)")
    .eq("id", user!.id)
    .single() as { data: ProfileWithOrg };

  const org = profile?.organizations;
  const plan = org?.plan ?? "free";
  const planInfo = PLAN_FEATURES[plan] ?? PLAN_FEATURES.free;

  const { count: alertCount } = await supabase
    .from("alert_rules")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  return (
    <div>
      <Header title="설정" description="계정 및 구독 관리" />

      <div className="p-4 sm:p-6 space-y-6">
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Profile */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
              <User className="h-4 w-4 text-gray-400" />
              프로필
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">이름</span>
                <span className="font-medium text-gray-900">
                  {profile?.full_name ?? "-"}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">이메일</span>
                <span className="font-medium text-gray-900">{profile?.email ?? user?.email ?? "-"}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">역할</span>
                <span className="font-medium text-gray-900">
                  {profile?.role ?? "member"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">가입일</span>
                <span className="font-medium text-gray-900">
                  {formatDate(profile?.created_at ?? user?.created_at ?? "")}
                </span>
              </div>
            </div>
          </div>

          {/* Organization */}
          {org && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                <Building2 className="h-4 w-4 text-gray-400" />
                조직
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-3">
                  <span className="text-gray-500">조직명</span>
                  <span className="font-medium text-gray-900">{org.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Slug</span>
                  <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                    {org.slug}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Plan */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
              <CreditCard className="h-4 w-4 text-gray-400" />
              구독 플랜
            </h2>
            <div className="mb-4 flex items-center gap-3">
              <Badge
                variant={plan === "enterprise" ? "default" : plan === "pro" ? "success" : "secondary"}
                className="text-sm px-3 py-1"
              >
                {getPlanLabel(plan)}
              </Badge>
              {plan !== "enterprise" && (
                <a
                  href="#"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  업그레이드
                </a>
              )}
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                플랜 포함 기능
              </p>
              <ul className="space-y-1.5">
                {planInfo.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 text-sm text-gray-600">
              알림 사용:{" "}
              <strong className="text-gray-900">
                {alertCount ?? 0} / {plan === "enterprise" ? "∞" : org?.alert_limit ?? 3}
              </strong>
            </div>
          </div>

          {/* Plan Comparison */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 text-base font-semibold text-gray-900">플랜 비교</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(["free", "pro", "enterprise"] as const).map((p) => {
                const info = PLAN_FEATURES[p];
                const current = p === plan;
                return (
                  <div
                    key={p}
                    className={`rounded-lg border p-4 ${
                      current
                        ? "border-indigo-300 bg-indigo-50"
                        : "border-gray-200"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span className="font-semibold text-gray-900">
                        {getPlanLabel(p)}
                      </span>
                      {current && (
                        <Badge variant="default" className="text-[10px] py-0">현재</Badge>
                      )}
                    </div>
                    <p className="mb-3 text-xs text-gray-500">
                      알림 {p === "enterprise" ? "무제한" : `${info.alerts}개`}
                    </p>
                    <ul className="space-y-1">
                      {info.features.map((f) => (
                        <li key={f} className="text-xs text-gray-600 flex gap-1.5">
                          <span className="text-green-500">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
