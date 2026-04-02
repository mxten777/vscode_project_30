/**
 * NTIS (국가과학기술지식정보서비스) 과제 수집기
 * API: https://www.ntis.go.kr/openapi
 *
 * 1차 구현: NTIS Open API (공공데이터포털 연계)
 * 실제 API 키는 .env에서 NTIS_API_KEY로 관리
 */

import axios from "axios";
import type { RawGrantData } from "@/types";

const NTIS_BASE_URL =
  "https://api.ntis.go.kr/gateway/lib/search/project/json";

interface NtisProject {
  prjCd?: string;
  prjNm?: string;
  instNm?: string;
  totThdAmt?: string | number;
  rschFld?: string;
  region?: string;
  taskTarget?: string;
  ancmtBgnDt?: string;
  ancmtEndDt?: string;
  prjUrl?: string;
  abstr?: string;
}

interface NtisApiResponse {
  totalCount?: number;
  items?: NtisProject[];
}

function parseKoreanAmount(text: string | number | undefined): number | undefined {
  if (!text) return undefined;
  if (typeof text === "number") return text;
  const num = parseFloat(text.replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return undefined;
  // NTIS 금액 단위: 천원 → 원 변환
  return Math.round(num * 1000);
}

function parseDate(raw: string | undefined): string | undefined {
  if (!raw || raw.length < 8) return undefined;
  const s = raw.replace(/\D/g, "");
  if (s.length === 8) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return undefined;
}

export async function collectNtisGrants(
  pageNo = 1,
  numOfRows = 100
): Promise<RawGrantData[]> {
  const apiKey = process.env.NTIS_API_KEY;
  if (!apiKey) {
    console.warn("[NTIS] API key not configured — using mock data");
    return getMockNtisData();
  }

  try {
    const { data } = await axios.get<NtisApiResponse>(NTIS_BASE_URL, {
      params: {
        apiKey,
        pageNo,
        numOfRows,
        searchType: "project",
        sortOrder: "NEW",
      },
      timeout: 15_000,
    });

    const items = data.items ?? [];
    return items.map((item): RawGrantData => ({
      source: "ntis",
      source_id: item.prjCd ?? "",
      title: item.prjNm ?? "제목 없음",
      agency: item.instNm ?? "기관 미상",
      description: item.abstr,
      budget: parseKoreanAmount(item.totThdAmt),
      budget_text: item.totThdAmt ? String(item.totThdAmt) : undefined,
      category: item.rschFld,
      region: item.region,
      target: item.taskTarget,
      start_date: parseDate(item.ancmtBgnDt),
      end_date: parseDate(item.ancmtEndDt),
      url: item.prjUrl,
    }));
  } catch (error) {
    console.error("[NTIS] Collection failed:", error);
    return getMockNtisData();
  }
}

function getMockNtisData(): RawGrantData[] {
  const now = new Date();
  const future = new Date(now.getFullYear(), now.getMonth() + 3, 30);
  const end = future.toISOString().split("T")[0];
  const start = new Date().toISOString().split("T")[0];

  return [
    {
      source: "ntis",
      source_id: `NTIS-MOCK-${Date.now()}-1`,
      title: "AI 기반 스마트팩토리 고도화 기술개발 (Mock)",
      agency: "산업통상자원부",
      description: "AI·빅데이터 기반 제조혁신 기술 개발 지원",
      budget: 500_000_000,
      budget_text: "최대 5억원",
      category: "AI/빅데이터",
      region: "전국",
      target: "중소·중견기업",
      start_date: start,
      end_date: end,
      url: "https://www.ntis.go.kr",
    },
    {
      source: "ntis",
      source_id: `NTIS-MOCK-${Date.now()}-2`,
      title: "그린에너지 기술개발 지원사업 (Mock)",
      agency: "산업통상자원부",
      description: "탄소중립 및 신재생에너지 기술 연구개발 지원",
      budget: 800_000_000,
      budget_text: "최대 8억원",
      category: "에너지/환경",
      region: "전국",
      target: "기업·대학·연구소",
      start_date: start,
      end_date: end,
      url: "https://www.ntis.go.kr",
    },
  ];
}
