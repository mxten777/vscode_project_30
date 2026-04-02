"use client";

import { Bell, Search, Command, Menu } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMobileMenu } from "./app-shell";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  const router = useRouter();
  const openSidebar = useMobileMenu();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-md px-4 sm:px-6">
      {/* Left: hamburger (mobile) + title */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile hamburger */}
        <button
          onClick={openSidebar}
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 lg:hidden"
          aria-label="메뉴 열기"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold tracking-tight text-gray-900 leading-none truncate">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-[12px] text-gray-400 leading-tight truncate max-w-xs hidden sm:block">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Search button — text hidden on small screens */}
        <button
          onClick={() => router.push("/grants")}
          className="group flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[13px] text-gray-400 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-500"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">과제 검색</span>
          <span className="hidden md:flex items-center gap-0.5 ml-1 rounded border border-gray-200 bg-white px-1 py-0.5 text-[10px] text-gray-300 group-hover:border-indigo-200 group-hover:text-indigo-300">
            <Command className="h-2.5 w-2.5" />K
          </span>
        </button>

        {/* Notifications */}
        <Link
          href="/alerts"
          className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-500"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500" />
        </Link>
      </div>
    </header>
  );
}
