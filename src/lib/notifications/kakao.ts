/**
 * 카카오 알림톡 (Kakao BizMessage)
 * 카카오 비즈니스 채널 연동 — 선택적 알림 채널
 *
 * 실제 사용 시: KAKAO_API_KEY, KAKAO_TEMPLATE_ID 필요
 */

import axios from "axios";
import type { Grant, AlertRule } from "@/types";
import { formatBudget, formatDate } from "@/lib/utils";

const KAKAO_API_URL = "https://api-alimtalk.kakao.com/v2/services";

export interface KakaoAlertPayload {
  phoneNumber: string;
  rule: AlertRule;
  grants: Grant[];
}

function buildKakaoMessage(grants: Grant[], ruleName: string): string {
  const lines = [`[GrantSight] 신규 과제 알림`, `알림 조건: ${ruleName}`, ``];

  grants.slice(0, 5).forEach((g, i) => {
    lines.push(`${i + 1}. ${g.title}`);
    lines.push(`   기관: ${g.agency}`);
    lines.push(`   지원금: ${g.budget_text ?? formatBudget(g.budget)}`);
    lines.push(`   마감: ${g.end_date ? formatDate(g.end_date) : "상시"}`);
    if (g.url) lines.push(`   링크: ${g.url}`);
    lines.push(``);
  });

  if (grants.length > 5) {
    lines.push(`외 ${grants.length - 5}건 더 있습니다.`);
  }

  return lines.join("\n");
}

export async function sendKakaoAlertTalk(
  payload: KakaoAlertPayload
): Promise<boolean> {
  const apiKey = process.env.KAKAO_API_KEY;
  const templateId = process.env.KAKAO_TEMPLATE_ID;

  if (!apiKey || !templateId) {
    console.warn("[Kakao] API key or template ID not configured — skipping");
    return false;
  }

  const { phoneNumber, rule, grants } = payload;
  if (!grants.length) return false;

  try {
    await axios.post(
      `${KAKAO_API_URL}/messages`,
      {
        templateId,
        recipientList: [
          {
            recipientNo: phoneNumber,
            templateParameter: {
              ruleName: rule.name,
              grantCount: String(grants.length),
              grantList: buildKakaoMessage(grants, rule.name),
            },
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `KakaoAK ${apiKey}`,
        },
        timeout: 10_000,
      }
    );
    return true;
  } catch (e) {
    console.error("[Kakao] Send error:", e);
    return false;
  }
}
