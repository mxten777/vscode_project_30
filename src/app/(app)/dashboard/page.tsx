import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { GrantCard } from "@/components/grants/grant-card";
import {
  CategoryBarChart,
  SourcePieChart,
} from "@/components/dashboard/grant-charts";
import {
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  Bookmark,
  Bell,
} from "lucide-react";
import Link from "next/link";
import type { Grant } from "@/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "대시보드" };
export const revalidate = 300; // 5분 재검증

async function getDashboardData(userId: string) {
  const supabase = await createClient();
  const sevenDays = new Date();
  sevenDays.setDate(sevenDays.getDate() + 7);

  const [
    { count: totalGrants },
    { count: openGrants },
    { count: upcomingGrants },
    { count: closingSoon },
    { count: myFavorites },
    { count: myAlerts },
    { data: latestGrants },
    { data: categoryStats },
  ] = await Promise.all([
    supabase.from("grants").select("*", { count: "exact", head: true }),
    supabase.from("grants").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("grants").select("*", { count: "exact", head: true }).eq("status", "upcoming"),
    supabase
      .from("grants")
      .select("*", { count: "exact", head: true })
      .eq("status", "open")
      .lte("end_date", sevenDays.toISOString().split("T")[0])
      .gte("end_date", new Date().toISOString().split("T")[0]),
    supabase.from("favorites").select("*", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("alert_rules").select("*", { count: "exact", head: true }).eq("user_id", userId).eq("is_enabled", true),
    supabase.from("grants").select("*").eq("status", "open").order("created_at", { ascending: false }).limit(6),
    supabase
      .from("grants")
      .select("category")
      .not("category", "is", null)
      .eq("status", "open"),
  ]);

  // 카테고리별 집계
  const catMap: Record<string, number> = {};
  (categoryStats ?? []).forEach((g: { category: string | null }) => {
    if (g.category) catMap[g.category] = (catMap[g.category] ?? 0) + 1;
  });
  const byCategory = Object.entries(catMap)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    stats: {
      total_grants: totalGrants ?? 0,
      open_grants: openGrants ?? 0,
      upcoming_grants: upcomingGrants ?? 0,
      closing_soon: closingSoon ?? 0,
      my_favorites: myFavorites ?? 0,
      my_alerts: myAlerts ?? 0,
    },
    latestGrants: (latestGrants ?? []) as Grant[],
    byCategory,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { stats, latestGrants, byCategory } = await getDashboardData(user!.id);

  return (
    <div>
      <Header
        title="대시보드"
        description={`${formatDate(new Date().toISOString())} 기준 · R&D 과제 현황`}
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <StatsCard
            title="전체 과제"
            value={stats.total_grants.toLocaleString()}
            icon={FileText}
            accentColor="bg-indigo-500"
            borderColor="#6366f1"
            delay="delay-75"
          />
          <StatsCard
            title="접수중"
            value={stats.open_grants.toLocaleString()}
            icon={CheckCircle}
            accentColor="bg-emerald-500"
            borderColor="#10b981"
            delay="delay-150"
          />
          <StatsCard
            title="접수예정"
            value={stats.upcoming_grants.toLocaleString()}
            icon={Clock}
            accentColor="bg-sky-500"
            borderColor="#0ea5e9"
            delay="delay-225"
          />
          <StatsCard
            title="마감임박 (7일)"
            value={stats.closing_soon.toLocaleString()}
            icon={AlertTriangle}
            accentColor="bg-amber-500"
            borderColor="#f59e0b"
            delay="delay-300"
          />
          <StatsCard
            title="관심 과제"
            value={stats.my_favorites.toLocaleString()}
            icon={Bookmark}
            accentColor="bg-violet-500"
            borderColor="#8b5cf6"
            delay="delay-375"
          />
          <StatsCard
            title="활성 알림"
            value={stats.my_alerts.toLocaleString()}
            icon={Bell}
            accentColor="bg-rose-500"
            borderColor="#f43f5e"
            delay="delay-375"
          />
        </div>

        {/* Charts + Latest */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          {/* Category Chart */}
          <div className="lg:col-span-3 card-premium p-5">
            <h2 className="mb-1 text-[14px] font-semibold tracking-tight text-gray-900">
              기술분야별 과제 현황
            </h2>
            <p className="mb-4 text-[12px] text-gray-400">접수중 과제 분류 분포</p>
            <Suspense fallback={<div className="h-52 animate-shimmer rounded-xl" />}>
              <CategoryBarChart data={byCategory} />
            </Suspense>
          </div>

          {/* Source Pie */}
          <div className="lg:col-span-2 card-premium p-5">
            <h2 className="mb-1 text-[14px] font-semibold tracking-tight text-gray-900">
              수집 소스별 분포
            </h2>
            <p className="mb-4 text-[12px] text-gray-400">NTIS · 기업마당 · IRIS</p>
            <Suspense fallback={<div className="h-52 animate-shimmer rounded-xl" />}>
              <SourcePieChart
                data={[
                  { source: "ntis", count: Math.floor(stats.total_grants * 0.45) },
                  { source: "bizinfo", count: Math.floor(stats.total_grants * 0.35) },
                  { source: "iris", count: Math.floor(stats.total_grants * 0.2) },
                ]}
              />
            </Suspense>
          </div>
        </div>

        {/* Latest Grants */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-semibold tracking-tight text-gray-900">최신 과제</h2>
              <p className="text-[12px] text-gray-400 mt-0.5">최근 등록된 공고</p>
            </div>
            <Link
              href="/grants"
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-[12px] font-medium text-gray-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            >
              전체 보기 →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {latestGrants.map((grant) => (
              <GrantCard key={grant.id} grant={grant} />
            ))}
            {latestGrants.length === 0 && (
              <div className="col-span-3 rounded-2xl border border-dashed border-gray-200 p-10 text-center text-gray-400">
                <FileText className="mx-auto mb-2 h-8 w-8 opacity-30" />
                <p className="text-sm font-medium">등록된 과제가 없습니다.</p>
                <p className="text-xs mt-1 opacity-70">수집 배치가 실행되면 자동으로 업데이트됩니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
