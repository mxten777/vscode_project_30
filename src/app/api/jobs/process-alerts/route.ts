/**
 * POST /api/jobs/process-alerts
 * Vercel Cron: "10 * * * *" (매 시간 10분)
 *
 * 활성화된 알림 규칙과 신규 과제를 매칭하여 알림 발송
 */

import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGrantAlertEmail } from "@/lib/notifications/email";
import { sendKakaoAlertTalk } from "@/lib/notifications/kakao";
import type { AlertRule, Grant } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  if (process.env.NODE_ENV === "development") return true;
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true;
  return authHeader === `Bearer ${cronSecret}`;
}

/** 알림 규칙에 맞는 과제 필터링 */
function matchesRule(grant: Grant, rule: AlertRule): boolean {
  if (rule.keyword) {
    const kw = rule.keyword.toLowerCase();
    const inTitle = grant.title.toLowerCase().includes(kw);
    const inDesc = (grant.description ?? "").toLowerCase().includes(kw);
    const inCategory = (grant.category ?? "").toLowerCase().includes(kw);
    if (!inTitle && !inDesc && !inCategory) return false;
  }

  if (rule.agency) {
    if (!grant.agency.toLowerCase().includes(rule.agency.toLowerCase()))
      return false;
  }

  if (rule.budget_min && grant.budget !== null && grant.budget !== undefined) {
    if (grant.budget < rule.budget_min) return false;
  }

  if (rule.budget_max && grant.budget !== null && grant.budget !== undefined) {
    if (grant.budget > rule.budget_max) return false;
  }

  if (rule.category) {
    if (!(grant.category ?? "").toLowerCase().includes(rule.category.toLowerCase()))
      return false;
  }

  if (rule.region) {
    const region = grant.region ?? "전국";
    if (region !== "전국" && !region.includes(rule.region)) return false;
  }

  return true;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  // 마지막 1시간 이내 새로 등록된 과제만 처리
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { data: newGrants, error: grantError } = await supabase
    .from("grants")
    .select("*")
    .gte("created_at", since)
    .eq("status", "open");

  if (grantError) {
    return NextResponse.json({ error: grantError.message }, { status: 500 });
  }

  const grants: Grant[] = newGrants ?? [];
  if (!grants.length) {
    return NextResponse.json({ success: true, processed: 0, message: "No new grants" });
  }

  // 활성화된 알림 규칙 조회
  const { data: rules, error: ruleError } = await supabase
    .from("alert_rules")
    .select("*")
    .eq("is_enabled", true);

  if (ruleError) {
    return NextResponse.json({ error: ruleError.message }, { status: 500 });
  }

  let emailsSent = 0;
  let kakaosSent = 0;

  for (const rule of rules ?? []) {
    const alertRule = rule as AlertRule;
    const matched = grants.filter((g) => matchesRule(g, alertRule));
    if (!matched.length) continue;

    // 이미 발송된 알림 제외
    const { data: existingNotifs } = await supabase
      .from("alert_notifications")
      .select("grant_id, channel")
      .eq("rule_id", alertRule.id)
      .in(
        "grant_id",
        matched.map((g) => g.id)
      );

    const sentKeys = new Set(
      (existingNotifs ?? []).map((n) => `${n.grant_id}:${n.channel}`)
    );

    const newForEmail = matched.filter(
      (g) => !sentKeys.has(`${g.id}:email`)
    );
    const newForKakao = matched.filter(
      (g) => !sentKeys.has(`${g.id}:kakao`)
    );

    // 유저 이메일 조회
    const { data: profile } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", alertRule.user_id)
      .single();

    const userEmail = profile?.email;

    // Email 알림
    if (alertRule.notify_email && userEmail && newForEmail.length) {
      const sent = await sendGrantAlertEmail({
        to: userEmail,
        rule: alertRule,
        grants: newForEmail,
      });

      if (sent) {
        emailsSent++;
        await supabase.from("alert_notifications").insert(
          newForEmail.map((g) => ({
            rule_id: alertRule.id,
            user_id: alertRule.user_id,
            grant_id: g.id,
            channel: "email",
          }))
        );
      }
    }

    // 카카오 알림
    if (alertRule.notify_kakao && newForKakao.length) {
      // 전화번호는 profiles 확장 컬럼에서 가져옴 (옵션)
      const phone = ""; // TODO: profile.phone_number
      if (phone) {
        const sent = await sendKakaoAlertTalk({
          phoneNumber: phone,
          rule: alertRule,
          grants: newForKakao,
        });
        if (sent) {
          kakaosSent++;
          await supabase.from("alert_notifications").insert(
            newForKakao.map((g) => ({
              rule_id: alertRule.id,
              user_id: alertRule.user_id,
              grant_id: g.id,
              channel: "kakao",
            }))
          );
        }
      }
    }

    // last_run_at 업데이트
    await supabase
      .from("alert_rules")
      .update({ last_run_at: new Date().toISOString() })
      .eq("id", alertRule.id);
  }

  return NextResponse.json({
    success: true,
    new_grants_checked: grants.length,
    rules_processed: (rules ?? []).length,
    emails_sent: emailsSent,
    kakaos_sent: kakaosSent,
  });
}

export async function GET(request: Request) {
  return POST(request);
}
