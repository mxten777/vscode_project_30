import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GrantSight — 정부 R&D 과제를 가장 빠르게 찾는 방법",
    template: "%s | GrantSight",
  },
  description:
    "정부 R&D 과제 및 보조금 공고를 자동 수집하고, 사용자 조건 기반 알림과 분석 리포트를 제공하는 SaaS 플랫폼",
  keywords: ["R&D 과제", "보조금", "정부지원사업", "NTIS", "기업마당", "IRIS", "알림"],
  openGraph: {
    title: "GrantSight",
    description: "정부 R&D 과제를 가장 빠르게 찾는 방법",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
