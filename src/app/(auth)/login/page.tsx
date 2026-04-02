"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Zap, Bell, BarChart3, ArrowRight, Loader2 } from "lucide-react";

const FEATURES = [
  { icon: Zap,      label: "실시간 수집",   desc: "NTIS·기업마당·IRIS 자동 수집" },
  { icon: Bell,     label: "조건 알림",     desc: "키워드·분야·예산 맞춤 알림" },
  { icon: BarChart3, label: "통계 분석",    desc: "분야별·소스별 트렌드 분석" },
];

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(
        authError.message === "Invalid login credentials"
          ? "이메일 또는 비밀번호가 올바르지 않습니다."
          : authError.message
      );
      setLoading(false);
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left brand panel ── */}
      <div
        className="hidden lg:flex lg:w-[480px] lg:flex-shrink-0 flex-col justify-between p-12"
        style={{ background: "linear-gradient(135deg, #0a0a0f 0%, #1a1030 100%)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            <Search className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[18px] font-bold tracking-tight text-white">GrantSight</span>
        </div>

        {/* Hero text */}
        <div>
          <h2 className="text-[32px] font-bold leading-tight tracking-tight text-white mb-4">
            정부 R&D 과제를<br />
            <span style={{ background: "linear-gradient(135deg,#818cf8,#c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              가장 빠르게 찾는 방법
            </span>
          </h2>
          <p className="text-[15px] leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
            3개 데이터베이스 자동 수집, 맞춤 알림, 통계 분석까지 — 연구자와 기업을 위한 R&D 과제 플랫폼
          </p>

          {/* Features */}
          <div className="mt-8 space-y-4">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
                  style={{ background: "rgba(99,102,241,0.2)" }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: "#818cf8" }} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white">{label}</p>
                  <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.4)" }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.2)" }}>
          © 2026 GrantSight. All rights reserved.
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-12">
        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center lg:hidden">
          <div
            className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            <Search className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold text-gray-900">GrantSight</span>
        </div>

        <div className="w-full max-w-[360px]">
          <div className="mb-7">
            <h1 className="text-[24px] font-bold tracking-tight text-gray-900">다시 만나요 👋</h1>
            <p className="mt-1 text-[14px] text-gray-400">계정에 로그인하세요</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[13px] font-medium text-gray-700">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-10 rounded-lg border-gray-200 text-[14px] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-[13px] font-medium text-gray-700">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="h-10 rounded-lg border-gray-200 text-[14px] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5">
                <span className="mt-0.5 h-4 w-4 flex-shrink-0 rounded-full bg-red-500 text-center text-[10px] leading-4 text-white font-bold">!</span>
                <p className="text-[13px] text-red-700">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="h-10 w-full rounded-lg text-[14px] font-semibold"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  로그인 중...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  로그인
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13px] text-gray-400">
            계정이 없으신가요?{" "}
            <Link href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">
              무료로 시작하기
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
