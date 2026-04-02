"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, CheckCircle, ArrowRight, Loader2 } from "lucide-react";

const BENEFITS = [
  "NTIS · 기업마당 · IRIS 3개 소스 통합",
  "키워드·분야·예산 기반 맞춤 알림",
  "분야별 트렌드 통계 분석",
  "관심 과제 즐겨찾기 관리",
];

export default function SignupPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 8) {
      setError("비밀번호는 8자 이상이어야 합니다.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="w-full max-w-sm text-center animate-fade-up">
          <div
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
          >
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-[22px] font-bold tracking-tight text-gray-900">확인 이메일 발송됨</h2>
          <p className="mt-2 text-[14px] text-gray-400 leading-relaxed">
            <strong className="text-gray-700">{email}</strong>로 전송된 링크를 클릭하여<br />
            계정을 활성화하세요.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            로그인으로 이동 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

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
            무료로 시작하세요<br />
            <span style={{ background: "linear-gradient(135deg,#818cf8,#c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              지금 바로
            </span>
          </h2>
          <p className="text-[15px] leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>
            계정 생성 후 수천 건의 정부 R&D 과제를 즉시 검색·알림 설정할 수 있습니다
          </p>

          {/* Benefits */}
          <div className="space-y-3">
            {BENEFITS.map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <CheckCircle className="h-4 w-4 flex-shrink-0" style={{ color: "#34d399" }} />
                <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.65)" }}>{benefit}</span>
              </div>
            ))}
          </div>
        </div>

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
            <h1 className="text-[24px] font-bold tracking-tight text-gray-900">계정 만들기 🚀</h1>
            <p className="mt-1 text-[14px] text-gray-400">무료로 시작하세요</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName" className="text-[13px] font-medium text-gray-700">이름</Label>
              <Input
                id="fullName"
                placeholder="홍길동"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-10 rounded-lg border-gray-200 text-[14px] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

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
              <Label htmlFor="password" className="text-[13px] font-medium text-gray-700">비밀번호 (8자 이상)</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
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
                  가입 중...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  무료로 시작하기
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13px] text-gray-400">
            이미 계정이 있으신가요?{" "}
            <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              로그인
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

