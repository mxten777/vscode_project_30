import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isPast, differenceInDays } from "date-fns";
import { ko } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 금액을 한국어 형식으로 포맷 (e.g. 500000000 → 5억원) */
export function formatBudget(amount: number | null | undefined): string {
  if (!amount) return "금액 미정";
  if (amount >= 100_000_000) {
    const eok = amount / 100_000_000;
    return `${eok % 1 === 0 ? eok : eok.toFixed(1)}억원`;
  }
  if (amount >= 10_000_000) {
    const chun = amount / 10_000_000;
    return `${chun % 1 === 0 ? chun : chun.toFixed(1)}천만원`;
  }
  if (amount >= 10_000) {
    const man = amount / 10_000;
    return `${man % 1 === 0 ? man : man.toFixed(1)}만원`;
  }
  return `${amount.toLocaleString()}원`;
}

/** 날짜 포맷 */
export function formatDate(date: string | null | undefined): string {
  if (!date) return "-";
  return format(new Date(date), "yyyy.MM.dd", { locale: ko });
}

/** 마감까지 남은 시간 */
export function formatDeadline(endDate: string | null | undefined): string {
  if (!endDate) return "상시";
  const d = new Date(endDate);
  if (isPast(d)) return "마감";
  const diff = differenceInDays(d, new Date());
  if (diff === 0) return "오늘 마감";
  if (diff <= 7) return `D-${diff}`;
  return formatDate(endDate);
}

/** 상태 배지 색상 */
export function getStatusColor(status: string) {
  switch (status) {
    case "open":
      return "bg-green-100 text-green-800";
    case "upcoming":
      return "bg-blue-100 text-blue-800";
    case "closed":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

/** 소스 레이블 */
export function getSourceLabel(source: string): string {
  const labels: Record<string, string> = {
    ntis: "NTIS",
    bizinfo: "기업마당",
    iris: "IRIS",
    manual: "직접등록",
  };
  return labels[source] ?? source.toUpperCase();
}

/** 상태 레이블 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    open: "접수중",
    upcoming: "접수예정",
    closed: "마감",
  };
  return labels[status] ?? status;
}

/** 플랜 한글 레이블 */
export function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    free: "무료",
    pro: "Pro",
    enterprise: "Enterprise",
  };
  return labels[plan] ?? plan;
}

/** 상대적 시간 */
export function timeAgo(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ko });
}

/** 카테고리 목록 */
export const CATEGORIES = [
  "AI/빅데이터",
  "바이오/의료",
  "에너지/환경",
  "제조/생산",
  "소재/부품",
  "ICT/SW",
  "디지털전환",
  "R&D/연구",
  "창업/스타트업",
  "수출/글로벌",
  "인력/교육",
  "기타",
] as const;

/** 지역 목록 */
export const REGIONS = [
  "전국",
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "세종",
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
  "지방",
] as const;
