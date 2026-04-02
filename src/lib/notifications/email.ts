/**
 * Email 알림 — Resend 기반
 */

import { Resend } from "resend";
import type { Grant, AlertRule } from "@/types";
import { formatBudget, formatDate, getSourceLabel } from "@/lib/utils";

const FROM = process.env.FROM_EMAIL ?? "noreply@grantsight.io";

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");
  return new Resend(apiKey);
}

export interface EmailAlertPayload {
  to: string;
  rule: AlertRule;
  grants: Grant[];
}

function buildGrantHtml(grant: Grant): string {
  const deadline = grant.end_date ? formatDate(grant.end_date) : "상시";
  const budget = grant.budget_text ?? formatBudget(grant.budget);
  const source = getSourceLabel(grant.source);
  const url = grant.url ?? "#";

  return `
    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:12px;">
      <div style="display:flex;gap:8px;margin-bottom:6px;">
        <span style="background:#e0e7ff;color:#4338ca;padding:2px 8px;border-radius:4px;font-size:12px;">${source}</span>
        ${grant.category ? `<span style="background:#f3f4f6;color:#374151;padding:2px 8px;border-radius:4px;font-size:12px;">${grant.category}</span>` : ""}
      </div>
      <h3 style="margin:0 0 4px;font-size:16px;font-weight:600;color:#111827;">
        <a href="${url}" style="color:#4338ca;text-decoration:none;">${grant.title}</a>
      </h3>
      <p style="margin:0 0 8px;font-size:14px;color:#6b7280;">${grant.agency}</p>
      <div style="display:flex;gap:16px;font-size:13px;color:#374151;">
        <span>💰 ${budget}</span>
        <span>📅 마감: ${deadline}</span>
        ${grant.region ? `<span>📍 ${grant.region}</span>` : ""}
      </div>
    </div>
  `;
}

export async function sendGrantAlertEmail(
  payload: EmailAlertPayload
): Promise<boolean> {
  const { to, rule, grants } = payload;
  if (!grants.length) return false;

  const grantsHtml = grants.map(buildGrantHtml).join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>GrantSight 알림</title>
    </head>
    <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f9fafb;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
          <div style="width:40px;height:40px;background:#4338ca;border-radius:8px;display:flex;align-items:center;justify-content:center;">
            <span style="color:white;font-size:20px;">🔍</span>
          </div>
          <div>
            <h1 style="margin:0;font-size:20px;font-weight:700;color:#111827;">GrantSight</h1>
            <p style="margin:0;font-size:13px;color:#9ca3af;">정부 R&D 과제를 가장 빠르게 찾는 방법</p>
          </div>
        </div>

        <h2 style="font-size:18px;color:#111827;margin-bottom:8px;">
          신규 과제 ${grants.length}건이 발견되었습니다
        </h2>
        <p style="color:#6b7280;font-size:14px;margin-bottom:20px;">
          알림 조건: <strong>${rule.name}</strong>
          ${rule.keyword ? ` · 키워드: ${rule.keyword}` : ""}
          ${rule.category ? ` · 분야: ${rule.category}` : ""}
        </p>

        ${grantsHtml}

        <div style="margin-top:24px;padding-top:16px;border-top:1px solid #f3f4f6;text-align:center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/grants"
             style="display:inline-block;background:#4338ca;color:white;padding:10px 24px;border-radius:8px;text-decoration:none;font-size:14px;">
            전체 과제 보기
          </a>
        </div>

        <p style="margin-top:20px;font-size:12px;color:#9ca3af;text-align:center;">
          알림 수신을 원하지 않으시면
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/alerts" style="color:#6366f1;">알림 설정</a>에서 해제하세요.
        </p>
      </div>
    </body>
    </html>
  `;

  try {
    const resend = getResend();
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject: `[GrantSight] 신규 과제 ${grants.length}건 — ${rule.name}`,
      html,
    });

    if (error) {
      console.error("[Email] Send error:", error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[Email] Exception:", e);
    return false;
  }
}
