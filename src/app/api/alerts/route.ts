/**
 * GET  /api/alerts        — 알림 규칙 목록
 * POST /api/alerts        — 알림 규칙 생성
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

type ProfileWithOrg = {
  org_id: string | null;
  organizations: { plan: string; alert_limit: number } | null;
} | null;

const AlertRuleSchema = z.object({
  name: z.string().min(1).max(100),
  keyword: z.string().optional(),
  agency: z.string().optional(),
  budget_min: z.number().positive().optional(),
  budget_max: z.number().positive().optional(),
  category: z.string().optional(),
  region: z.string().optional(),
  notify_email: z.boolean().default(true),
  notify_kakao: z.boolean().default(false),
  is_enabled: z.boolean().default(true),
});

export async function GET(_request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("alert_rules")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 플랜 제한 확인
  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id, organizations(plan, alert_limit)")
    .eq("id", user.id)
    .single() as { data: ProfileWithOrg };

  const alertLimit = profile?.organizations?.alert_limit ?? 3;

  const { count } = await supabase
    .from("alert_rules")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= alertLimit) {
    return NextResponse.json(
      {
        error: `알림 규칙은 최대 ${alertLimit}개까지 설정할 수 있습니다. 플랜을 업그레이드하세요.`,
        code: "ALERT_LIMIT_EXCEEDED",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AlertRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const orgId = profile?.org_id;

  const { data, error } = await supabase
    .from("alert_rules")
    .insert({
      ...parsed.data,
      user_id: user.id,
      org_id: orgId,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
