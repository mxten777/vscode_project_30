"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/header";
import { GrantSearchForm } from "@/components/grants/grant-search-form";
import { GrantCard } from "@/components/grants/grant-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, FileText } from "lucide-react";
import type { Grant, GrantSearchParams, PaginatedResponse } from "@/types";

async function fetchGrants(params: GrantSearchParams): Promise<PaginatedResponse<Grant>> {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  });
  const res = await fetch(`/api/grants?${sp.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch grants");
  return res.json();
}

export default function GrantsPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PaginatedResponse<Grant> | null>(null);
  const [params, setParams] = useState<GrantSearchParams>({ status: "open", per_page: 12 });
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const search = useCallback(async (newParams: GrantSearchParams) => {
    setLoading(true);
    const merged = { ...params, ...newParams, per_page: 12 };
    setParams(merged);
    try {
      const data = await fetchGrants(merged);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [params]);

  const goToPage = (page: number) => search({ page });

  const toggleFavorite = async (grantId: string, current: boolean) => {
    const newFavs = new Set(favorites);
    if (current) {
      await fetch(`/api/favorites?grant_id=${grantId}`, { method: "DELETE" });
      newFavs.delete(grantId);
    } else {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grant_id: grantId }),
      });
      newFavs.add(grantId);
    }
    setFavorites(newFavs);
  };

  return (
    <div>
      <Header title="과제 목록" description="정부 R&D 과제 및 보조금 공고 검색" />

      <div className="p-4 sm:p-6 space-y-4">
        {/* Search Form */}
        <GrantSearchForm initialValues={params} onSearch={search} />

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
              <span className="text-[13px] text-gray-400">검색 중...</span>
            </div>
          </div>
        ) : result === null ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-24 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50">
              <FileText className="h-7 w-7 text-gray-300" />
            </div>
            <p className="text-[14px] font-semibold text-gray-600">검색 조건을 입력하세요</p>
            <p className="mt-1 text-[13px] text-gray-400">키워드, 기관, 분야, 지역 등으로 필터링 가능합니다</p>
          </div>
        ) : (
          <>
            {/* Result Count */}
            <div className="flex items-center justify-between">
              <p className="text-[13px] text-gray-500">
                총{" "}
                <strong className="font-semibold text-gray-900">{result.total.toLocaleString()}</strong>건
                {params.keyword && (
                  <span className="ml-1 text-indigo-600">— &quot;{params.keyword}&quot;</span>
                )}
              </p>
            </div>

            {/* Grant Grid */}
            {result.data.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50">
                  <FileText className="h-7 w-7 text-gray-300" />
                </div>
                <p className="text-[14px] font-semibold text-gray-600">검색 결과가 없습니다</p>
                <p className="mt-1 text-[13px] text-gray-400">조건을 변경하여 다시 검색해보세요</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {result.data.map((grant) => (
                  <GrantCard
                    key={grant.id}
                    grant={grant}
                    isFavorite={favorites.has(grant.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {result.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={(params.page ?? 1) <= 1}
                  onClick={() => goToPage((params.page ?? 1) - 1)}
                  className="h-8 gap-1 rounded-lg border-gray-200 px-3 text-[13px]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  이전
                </Button>
                <span className="rounded-lg border border-gray-200 bg-white px-3 py-1 text-[13px] font-medium text-gray-700">
                  {params.page ?? 1} / {result.total_pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={(params.page ?? 1) >= result.total_pages}
                  onClick={() => goToPage((params.page ?? 1) + 1)}
                  className="h-8 gap-1 rounded-lg border-gray-200 px-3 text-[13px]"
                >
                  다음
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
