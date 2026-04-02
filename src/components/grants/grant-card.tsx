"use client";

import Link from "next/link";
import { ExternalLink, Bookmark, BookmarkCheck, Calendar, MapPin, Building2, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatBudget,
  formatDate,
  formatDeadline,
  getSourceLabel,
  getStatusLabel,
  cn,
} from "@/lib/utils";
import type { Grant } from "@/types";

interface GrantCardProps {
  grant: Grant;
  isFavorite?: boolean;
  onToggleFavorite?: (grantId: string, current: boolean) => void;
}

const statusVariant: Record<string, "success" | "default" | "secondary"> = {
  open: "success",
  upcoming: "default",
  closed: "secondary",
};

const statusBorderColor: Record<string, string> = {
  open: "#10b981",
  upcoming: "#6366f1",
  closed: "#e5e7eb",
};

const sourceColors: Record<string, string> = {
  ntis: "bg-indigo-50 text-indigo-700 border-indigo-100",
  bizinfo: "bg-sky-50 text-sky-700 border-sky-100",
  iris: "bg-violet-50 text-violet-700 border-violet-100",
};

export function GrantCard({ grant, isFavorite = false, onToggleFavorite }: GrantCardProps) {
  const deadline = formatDeadline(grant.end_date);
  const daysLeft = grant.end_date
    ? Math.ceil((new Date(grant.end_date).getTime() - Date.now()) / 86400000)
    : null;
  const isClosingSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 7;
  const borderColor = statusBorderColor[grant.status] ?? "#e5e7eb";

  return (
    <div
      className="card-premium group relative flex flex-col overflow-hidden px-5 py-4"
      style={{ borderLeft: `3px solid ${borderColor}` }}
    >
      {/* Top row: source + status + favorite */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Source badge */}
          <span
            className={cn(
              "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
              sourceColors[grant.source] ?? "bg-gray-50 text-gray-600 border-gray-100"
            )}
          >
            {getSourceLabel(grant.source)}
          </span>
          {/* Status badge */}
          <Badge variant={statusVariant[grant.status] ?? "secondary"} className="text-[10px] px-1.5 py-0.5">
            {getStatusLabel(grant.status)}
          </Badge>
          {isClosingSoon && (
            <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
              D-{daysLeft}
            </span>
          )}
        </div>
        {onToggleFavorite && (
          <button
            onClick={() => onToggleFavorite(grant.id, isFavorite)}
            className="flex-shrink-0 rounded-lg p-1 text-gray-300 transition-colors hover:bg-indigo-50 hover:text-indigo-500"
            title={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
          >
            {isFavorite ? (
              <BookmarkCheck className="h-4 w-4 text-indigo-500" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Title */}
      <Link href={`/grants/${grant.id}`} className="group/title mb-1.5 block">
        <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-gray-900 transition-colors group-hover/title:text-indigo-600">
          {grant.title}
        </h3>
      </Link>

      {/* Agency */}
      <div className="mb-3 flex items-center gap-1 text-[12px] text-gray-400">
        <Building2 className="h-3 w-3 flex-shrink-0" />
        <span className="truncate">{grant.agency}</span>
      </div>

      {/* Meta row */}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
        <span className="font-semibold text-gray-900">
          {grant.budget_text ?? formatBudget(grant.budget)}
        </span>
        <span
          className={cn(
            "flex items-center gap-1 text-gray-400",
            isClosingSoon && "font-semibold text-amber-600"
          )}
        >
          <Calendar className="h-3 w-3" />
          {deadline}
        </span>
        {grant.region && (
          <span className="flex items-center gap-1 text-gray-400">
            <MapPin className="h-3 w-3" />
            {grant.region}
          </span>
        )}
      </div>

      {/* Category tag */}
      {grant.category && (
        <div className="mt-2">
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">
            {grant.category}
          </span>
        </div>
      )}

      {/* External link on hover */}
      {grant.url && (
        <a
          href={grant.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-white/0 text-gray-300 opacity-0 shadow-none transition-all group-hover:bg-white group-hover:opacity-100 group-hover:shadow-sm hover:text-indigo-500"
          title="원문 바로가기"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}
