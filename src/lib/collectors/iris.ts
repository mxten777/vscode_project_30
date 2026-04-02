/**
 * IRIS (인터넷 과제정보 서비스) 수집기
 * API: https://www.iris.go.kr/openapi
 *
 * 과기부 산하 국가연구개발사업 과제정보 수집
 * 실제 API 키는 .env에서 IRIS_API_KEY로 관리
 */

import axios from "axios";
import type { RawGrantData } from "@/types";

const IRIS_BASE_URL = "https://www.iris.go.kr/pfsvc/service/prj/list";

interface IrisProject {
  prjNo?: string;
  prjNm?: string;
  execAgncNm?: string;
  bsnsRsumCn?: string;
  sprtAmt?: string | number;
  rndFldNm?: string;
  rndLclsNm?: string;
  taskTrgtNm?: string;
  apclPrdBgnDt?: string;
  apclPrdEndDt?: string;
  pblancUrl?: string;
}

interface IrisApiResponse {
  response?: {
    body?: {
      totalCount?: number;
      items?: { item?: IrisProject[] };
    };
  };
}

function parseAmount(val: string | number | undefined): number | undefined {
  if (!val) return undefined;
  const n = parseFloat(String(val).replace(/[^0-9.]/g, ""));
  if (isNaN(n)) return undefined;
  return Math.round(n * 1_000); // 천원 단위
}

function parseDate(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const s = raw.replace(/\D/g, "");
  if (s.length === 8) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return undefined;
}

export async function collectIrisGrants(
  pageNo = 1,
  numOfRows = 100
): Promise<RawGrantData[]> {
  const apiKey = process.env.IRIS_API_KEY;
  if (!apiKey) {
    console.warn("[IRIS] API key not configured — using mock data");
    return getMockIrisData();
  }

  try {
    const { data } = await axios.get<IrisApiResponse>(IRIS_BASE_URL, {
      params: {
        serviceKey: apiKey,
        pageNo,
        numOfRows,
        type: "json",
      },
      timeout: 15_000,
    });

    const items: IrisProject[] = data.response?.body?.items?.item ?? [];
    return items.map((item): RawGrantData => ({
      source: "iris",
      source_id: item.prjNo ?? "",
      title: item.prjNm ?? "제목 없음",
      agency: item.execAgncNm ?? "기관 미상",
      description: item.bsnsRsumCn,
      budget: parseAmount(item.sprtAmt),
      budget_text: item.sprtAmt ? String(item.sprtAmt) : undefined,
      category: item.rndFldNm ?? item.rndLclsNm,
      region: undefined,
      target: item.taskTrgtNm,
      start_date: parseDate(item.apclPrdBgnDt),
      end_date: parseDate(item.apclPrdEndDt),
      url: item.pblancUrl,
    }));
  } catch (error) {
    console.error("[IRIS] Collection failed:", error);
    return getMockIrisData();
  }
}

function getMockIrisData(): RawGrantData[] {
  const now = new Date();
  const future = new Date(now.getFullYear(), now.getMonth() + 6, 30);
  const end = future.toISOString().split("T")[0];
  const start = new Date().toISOString().split("T")[0];

  return [
    {
      source: "iris",
      source_id: `IRIS-MOCK-${Date.now()}-1`,
      title: "2026 R&D 바우처 지원사업 (Mock)",
      agency: "과학기술정보통신부",
      description: "R&D 역량 강화를 위한 연구기관 연계 지원",
      budget: 100_000_000,
      budget_text: "최대 1억원",
      category: "R&D/연구",
      region: "전국",
      target: "중소기업",
      start_date: start,
      end_date: end,
      url: "https://www.iris.go.kr",
    },
    {
      source: "iris",
      source_id: `IRIS-MOCK-${Date.now()}-2`,
      title: "바이오헬스 혁신기술 R&D 지원 (Mock)",
      agency: "보건복지부",
      description: "바이오·헬스 분야 혁신 기술 개발 지원",
      budget: 1_000_000_000,
      budget_text: "최대 10억원",
      category: "바이오/의료",
      region: "전국",
      target: "연구기관·기업",
      start_date: start,
      end_date: end,
      url: "https://www.iris.go.kr",
    },
  ];
}
