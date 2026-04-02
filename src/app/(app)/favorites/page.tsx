"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { GrantCard } from "@/components/grants/grant-card";
import { Bookmark, Trash2 } from "lucide-react";
import type { Favorite } from "@/types";

async function fetchFavorites(): Promise<Favorite[]> {
  const res = await fetch("/api/favorites");
  if (!res.ok) return [];
  const { data } = await res.json();
  return data;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites().then(setFavorites).finally(() => setLoading(false));
  }, []);

  const handleRemove = async (grantId: string) => {
    const res = await fetch(`/api/favorites?grant_id=${grantId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFavorites((prev) => prev.filter((f) => f.grant_id !== grantId));
    }
  };

  return (
    <div>
      <Header
        title="관심 과제"
        description="즐겨찾기에 저장한 과제 목록"
      />

      <div className="p-4 sm:p-6 space-y-5">
        <p className="text-sm text-gray-600">
          총 <strong>{favorites.length}</strong>개의 관심 과제
        </p>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20 text-center text-gray-400">
            <Bookmark className="mb-3 h-10 w-10 opacity-30" />
            <p className="font-medium">저장된 관심 과제가 없습니다</p>
            <p className="text-sm mt-1 opacity-70">
              과제 목록에서 북마크 아이콘을 눌러 추가하세요
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {favorites.map((fav) =>
              fav.grants ? (
                <div key={fav.id} className="relative group">
                  <GrantCard
                    grant={fav.grants}
                    isFavorite
                    onToggleFavorite={(grantId) => handleRemove(grantId)}
                  />
                </div>
              ) : null
            )}
          </div>
        )}
      </div>
    </div>
  );
}
