"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Bell,
  Bookmark,
  Settings,
  Search,
  LogOut,
  Sparkles,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/grants",    label: "과제 목록", icon: FileText },
  { href: "/alerts",    label: "알림 설정", icon: Bell },
  { href: "/favorites", label: "관심 과제", icon: Bookmark },
  { href: "/settings",  label: "설정",      icon: Settings },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <aside
      className="sidebar-scroll flex h-screen w-[220px] flex-shrink-0 flex-col overflow-y-auto"
      style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--sidebar-border)" }}
    >
      {/* Logo + mobile close */}
      <div className="flex h-14 items-center gap-2.5 px-5">
        <div
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
        >
          <Search className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold tracking-tight text-white">
            GrantSight
          </span>
        </div>
        {/* Mobile close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg lg:hidden"
            style={{ color: "rgba(255,255,255,0.4)" }}
            aria-label="메뉴 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 h-px" style={{ background: "var(--sidebar-border)" }} />

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3">
        <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>
          메뉴
        </p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }, idx) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  className={cn(
                    "sidebar-active-glow group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150 animate-fade-up",
                    `delay-${[75,150,225,300,375][idx] ?? 75}`
                  )}
                  style={{
                    color: active ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
                    background: active ? "var(--sidebar-active-bg)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) (e.currentTarget as HTMLElement).style.background = "var(--sidebar-hover-bg)";
                  }}
                  onMouseLeave={(e) => {
                    if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
                  }}
                >
                  <Icon
                    className="h-4 w-4 flex-shrink-0 transition-colors"
                    style={{ color: active ? "#818cf8" : "rgba(255,255,255,0.35)" }}
                  />
                  <span className="flex-1">{label}</span>
                  {active && (
                    <ChevronRight className="h-3 w-3 opacity-40" style={{ color: "#818cf8" }} />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Upgrade banner */}
        <div
          className="mx-1 mt-4 rounded-xl p-3"
          style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)" }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />
            <span className="text-[12px] font-semibold text-white">Pro 플랜</span>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
            실시간 알림 & AI 요약 리포트
          </p>
        </div>
      </nav>

      {/* Divider */}
      <div className="mx-4 h-px" style={{ background: "var(--sidebar-border)" }} />

      {/* Sign Out */}
      <div className="p-2">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-all"
          style={{ color: "rgba(255,255,255,0.4)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "var(--sidebar-hover-bg)";
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)";
          }}
        >
          <LogOut className="h-4 w-4 flex-shrink-0 opacity-50" />
          로그아웃
        </button>
      </div>
    </aside>
  );
}

