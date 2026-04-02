/**
 * 기업마당 (BizInfo) 지원사업 수집기
 * API: https://www.bizinfo.go.kr/openapi
 *
 * Open API 기반 지원사업 공고 수집
 * 실제 API 키는 .env에서 BIZINFO_API_KEY로 관리
 */

import axios from "axios";
import type { RawGrantData } from "@/types";

const BIZINFO_BASE_URL =
  "https://www.bizinfo.go.kr/uss/rss/bizInfoListJson.do";

interface BizInfoItem {
  pblancId?: string;
  pblancNm?: string;
  suprtInstNm?: string;
  bsnsSumryCn?: string;
  sprtAmtInfo?: string;
  bizDivNm?: string;
  tgtrEntpSizeNm?: string;
  tgtrZonNm?: string;
  reqstBgnDe?: string;
  reqstEndDe?: string;
  dtlDe?: string;
  pblancUrl?: string;
}

interface BizInfoResponse {
  totalCount?: number;
  items?: BizInfoItem[];
}

function parseBudget(text: string | undefined): number | undefined {
  if (!text) return undefined;
  // "5천만원", "2억원" 등 파싱
  const eok = text.match(/(\d+(?:\.\d+)?)\s*억/);
  if (eok) return Math.round(parseFloat(eok[1]) * 100_000_000);
  const chunman = text.match(/(\d+(?:\.\d+)?)\s*천만/);
  if (chunman) return Math.round(parseFloat(chunman[1]) * 10_000_000);
  const man = text.match(/(\d+(?:\.\d+)?)\s*만/);
  if (man) return Math.round(parseFloat(man[1]) * 10_000);
  const won = text.match(/(\d[\d,]+)/);
  if (won) return parseInt(won[1].replace(/,/g, ""), 10);
  return undefined;
}

function parseDate(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const s = raw.replace(/\D/g, "");
  if (s.length === 8) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return undefined;
}

export async function collectBizInfoGrants(
  pageIndex = 1,
  pageUnit = 100
): Promise<RawGrantData[]> {
  const apiKey = process.env.BIZINFO_API_KEY;
  if (!apiKey) {
    console.warn("[BizInfo] API key not configured — using mock data");
    return getMockBizInfoData();
  }

  try {
    const { data } = await axios.get<BizInfoResponse>(BIZINFO_BASE_URL, {
      params: {
        crtfcKey: apiKey,
        dataType: "json",
        pageIndex,
        pageUnit,
      },
      timeout: 15_000,
    });

    const items = data.items ?? [];
    return items.map((item): RawGrantData => ({
      source: "bizinfo",
      source_id: item.pblancId ?? "",
      title: item.pblancNm ?? "제목 없음",
      agency: item.suprtInstNm ?? "기관 미상",
      description: item.bsnsSumryCn,
      budget: parseBudget(item.sprtAmtInfo),
      budget_text: item.sprtAmtInfo,
      category: item.bizDivNm,
      region: item.tgtrZonNm,
      target: item.tgtrEntpSizeNm,
      start_date: parseDate(item.reqstBgnDe),
      end_date: parseDate(item.reqstEndDe),
      url: item.pblancUrl ?? item.dtlDe,
    }));
  } catch (error) {
    console.error("[BizInfo] Collection failed:", error);
    return getMockBizInfoData();
  }
}

function getMockBizInfoData(): RawGrantData[] {
  const now = new Date();
  const future = new Date(now.getFullYear(), now.getMonth() + 4, 15);
  const end = future.toISOString().split("T")[0];
  const start = new Date().toISOString().split("T")[0];

  return [
    {
      source: "bizinfo",
      source_id: `BIZ-MOCK-${Date.now()}-1`,
      title: "스타트업 혁신기술 사업화 지원 (Mock)",
      agency: "중소벤처기업부",
      description: "기술창업 초기 기업 대상 사업화 자금 지원",
      budget: 200_000_000,
      budget_text: "최대 2억원",
      category: "창업/스타트업",
      region: "서울",
      target: "창업 3년 이내",
      start_date: start,
      end_date: end,
      url: "https://www.bizinfo.go.kr",
    },
    {
      source: "bizinfo",
      source_id: `BIZ-MOCK-${Date.now()}-2`,
      title: "지역 중소기업 디지털 전환 지원 (Mock)",
      agency: "중소벤처기업부",
      description: "지역 소재 중소기업 DX 전환 자금 지원",
      budget: 50_000_000,
      budget_text: "최대 5천만원",
      category: "디지털전환",
      region: "지방",
      target: "지역 중소기업",
      start_date: start,
      end_date: end,
      url: "https://www.bizinfo.go.kr",
    },
  ];
}
