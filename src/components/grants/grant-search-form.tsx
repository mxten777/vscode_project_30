"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { CATEGORIES, REGIONS } from "@/lib/utils";
import type { GrantSearchParams } from "@/types";

interface GrantSearchFormProps {
  initialValues?: GrantSearchParams;
  onSearch: (params: GrantSearchParams) => void;
}

export function GrantSearchForm({ initialValues, onSearch }: GrantSearchFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [form, setForm] = useState<GrantSearchParams>({
    keyword: initialValues?.keyword ?? "",
    agency: initialValues?.agency ?? "",
    budget_min: initialValues?.budget_min,
    budget_max: initialValues?.budget_max,
    category: initialValues?.category ?? "",
    region: initialValues?.region ?? "",
    status: initialValues?.status,
  });

  const set = (key: keyof GrantSearchParams, value: string | number | undefined) => {
    setForm((prev) => ({ ...prev, [key]: value || undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ ...form, page: 1 });
  };

  const handleReset = () => {
    const empty: GrantSearchParams = {};
    setForm(empty);
    onSearch(empty);
  };

  const hasFilters = Object.values(form).some(Boolean);

  return (
    <form onSubmit={handleSubmit} className="card-premium p-4">
      {/* 기본 검색 */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
          <Input
            placeholder="키워드 검색 (과제명, 기관명, 분야...)"
            value={form.keyword ?? ""}
            onChange={(e) => set("keyword", e.target.value)}
            className="h-10 rounded-lg border-gray-200 pl-9 text-[14px] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <Button
          type="submit"
          className="h-10 rounded-lg px-4 text-[13px] font-semibold"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
        >
          검색
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowAdvanced((v) => !v)}
          className={`h-10 rounded-lg gap-1.5 text-[13px] border-gray-200 ${showAdvanced ? "bg-indigo-50 border-indigo-200 text-indigo-600" : ""}`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          필터
        </Button>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className="h-10 gap-1.5 text-[13px] text-gray-400 hover:text-gray-700"
          >
            <X className="h-3.5 w-3.5" />
            초기화
          </Button>
        )}
      </div>

      {/* 고급 검색 */}
      {showAdvanced && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">기관</Label>
            <Input
              placeholder="기관명"
              value={form.agency ?? ""}
              onChange={(e) => set("agency", e.target.value)}
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">기술분야</Label>
            <Select
              value={form.category ?? ""}
              onChange={(e) => set("category", e.target.value)}
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            >
              <option value="">전체</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">지역</Label>
            <Select
              value={form.region ?? ""}
              onChange={(e) => set("region", e.target.value)}
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            >
              <option value="">전체</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">상태</Label>
            <Select
              value={form.status ?? ""}
              onChange={(e) =>
                set("status", e.target.value as GrantSearchParams["status"])
              }
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            >
              <option value="">전체</option>
              <option value="open">접수중</option>
              <option value="upcoming">접수예정</option>
              <option value="closed">마감</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">지원금 최소 (원)</Label>
            <Input
              type="number"
              placeholder="예: 50000000"
              value={form.budget_min ?? ""}
              onChange={(e) =>
                set("budget_min", e.target.value ? Number(e.target.value) : undefined)
              }
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] font-medium text-gray-500">지원금 최대 (원)</Label>
            <Input
              type="number"
              placeholder="예: 500000000"
              value={form.budget_max ?? ""}
              onChange={(e) =>
                set("budget_max", e.target.value ? Number(e.target.value) : undefined)
              }
              className="h-9 rounded-lg border-gray-200 text-[13px]"
            />
          </div>
        </div>
      )}
    </form>
  );
}
