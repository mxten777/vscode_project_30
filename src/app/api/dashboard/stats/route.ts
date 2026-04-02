/**
 * GET /api/dashboard/stats — 대시보드 통계
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  const [
    { count: totalGrants },
    { count: openGrants },
    { count: upcomingGrants },
    { count: closingSoon },
    { count: myFavorites },
    { count: myAlerts },
    { data: byCategory },
    { data: monthly },
  ] = await Promise.all([
    supabase.from("grants").select("*", { count: "exact", head: true }),
    supabase.from("grants").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("grants").select("*", { count: "exact", head: true }).eq("status", "upcoming"),
    supabase
      .from("grants")
      .select("*", { count: "exact", head: true })
      .eq("status", "open")
      .lte("end_date", sevenDaysFromNow.toISOString().split("T")[0])
      .gte("end_date", new Date().toISOString().split("T")[0]),
    supabase
      .from("favorites")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("alert_rules")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_enabled", true),
    supabase.rpc("get_grants_by_category"),
    supabase.rpc("get_monthly_grants"),
  ]);

  return NextResponse.json({
    stats: {
      total_grants: totalGrants ?? 0,
      open_grants: openGrants ?? 0,
      upcoming_grants: upcomingGrants ?? 0,
      closing_soon: closingSoon ?? 0,
      my_favorites: myFavorites ?? 0,
      my_alerts: myAlerts ?? 0,
    },
    by_category: byCategory ?? [],
    monthly: monthly ?? [],
  });
}
