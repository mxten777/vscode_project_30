/**
 * POST /api/jobs/poll-grants
 * Vercel Cron: "0 * * * *" (매 시간 정각)
 *
 * 모든 소스에서 과제를 수집하여 Supabase에 저장
 */

import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { runAllCollectors } from "@/lib/collectors";

export const runtime = "nodejs";
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  if (process.env.NODE_ENV === "development") return true;
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true;
  return authHeader === `Bearer ${cronSecret}`;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ 오류: "권한 없음" }, { status: 401 });
  }

  const supabase = createAdminClient();

  // 수집 로그 시작
  const { data: logEntry } = await supabase
    .from("collector_logs")
    .insert({ source: "all", status: "running" })
    .select()
    .single();

  const logId = logEntry?.id;

  try {
    const result = await runAllCollectors();

    // 수집 로그 완료 업데이트
    if (logId) {
      await supabase
        .from("collector_logs")
        .update({
          finished_at: new Date().toISOString(),
          total_fetched: result.total_fetched,
          new_grants: result.new_grants,
          updated_grants: result.updated_grants,
          status: "success",
        })
        .eq("id", logId);
    }

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[poll-grants] Error:", msg);

    if (logId) {
      await supabase
        .from("collector_logs")
        .update({
          finished_at: new Date().toISOString(),
          status: "error",
          error_message: msg,
        })
        .eq("id", logId);
    }

    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

// Vercel Cron triggers via GET
export async function GET(request: Request) {
  return POST(request);
}
