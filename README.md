# GrantSight

**정부 R&D 과제를 가장 빠르게 찾는 방법**

정부 R&D 과제 및 보조금 공고를 자동 수집하고, 사용자 조건 기반 알림과 분석 리포트를 제공하는 SaaS 플랫폼.

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | Next.js 14 (App Router), TypeScript, TailwindCSS |
| Backend | Supabase (Postgres + RLS) |
| 배포 | Vercel |
| 알림 | Resend (Email), Kakao 알림톡 |
| 배치 | Vercel Cron |
| 차트 | Recharts |

---

## 폴더 구조

```
src/
├── app/
│   ├── (auth)/login,signup          # 인증 페이지
│   ├── (app)/                       # 인증 필요 페이지
│   │   ├── dashboard/               # 대시보드
│   │   ├── grants/[id]              # 과제 목록 + 상세
│   │   ├── alerts/                  # 알림 설정
│   │   ├── favorites/               # 관심 과제
│   │   └── settings/                # 설정
│   └── api/
│       ├── jobs/poll-grants         # 과제 수집 Cron
│       ├── jobs/process-alerts      # 알림 발송 Cron
│       ├── grants/                  # 검색 API
│       ├── alerts/                  # 알림 규칙 CRUD
│       ├── favorites/               # 즐겨찾기 CRUD
│       └── dashboard/stats          # 통계 API
├── components/
│   ├── layout/sidebar,header
│   ├── grants/grant-card,search-form
│   ├── alerts/alert-rule-form
│   └── dashboard/stats-card,charts
├── lib/
│   ├── supabase/client,server,admin
│   ├── collectors/ntis,bizinfo,iris # 수집기
│   ├── notifications/email,kakao
│   └── utils.ts
└── types/index.ts
supabase/
├── migrations/001_initial_schema.sql
├── migrations/002_rpc_functions.sql
└── seed.sql
```

---

## 빠른 시작

### 1. 환경 변수 설정

```bash
cp .env.example .env.local
```

`.env.local`에 Supabase URL, 키, Resend 키 입력.

### 2. 패키지 설치

```bash
npm install
```

### 3. Supabase 마이그레이션

Supabase 대시보드 > SQL Editor에서 다음 파일을 순서대로 실행:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rpc_functions.sql`
3. (선택) `supabase/seed.sql`

### 4. 개발 서버 실행

```bash
npm run dev
```

---

## 데이터 수집 소스

| 소스 | 설명 | API |
|------|------|-----|
| NTIS | 국가과학기술지식정보서비스 | `NTIS_API_KEY` |
| 기업마당 | 중소벤처기업부 지원사업 | `BIZINFO_API_KEY` |
| IRIS | 과기부 국가연구개발사업 | `IRIS_API_KEY` |

> API 키 미설정 시 Mock 데이터로 동작합니다.

---

## Cron 스케줄

| 엔드포인트 | 스케줄 | 설명 |
|-----------|--------|------|
| `/api/jobs/poll-grants` | `0 * * * *` | 매 시간 과제 수집 |
| `/api/jobs/process-alerts` | `10 * * * *` | 매 시간 10분 알림 발송 |

---

## SaaS 플랜

| 플랜 | 알림 수 | 가격 |
|------|---------|------|
| Free | 3개 | 무료 |
| Pro | 50개 | 월 구독 |
| Enterprise | 무제한 | 연간 계약 |

---

## 개발 단계 (5일 MVP)

- [x] Day 1: DB 스키마 + Supabase 설정
- [x] Day 2: 수집 API (NTIS, 기업마당, IRIS)
- [x] Day 3: 검색 + 목록 UI
- [x] Day 4: 알림 설정 + 발송
- [x] Day 5: 대시보드 리포트 + 배포

---

## 주요 명령어

```bash
npm run dev          # 개발 서버
npm run build        # 프로덕션 빌드
npm run type-check   # 타입 체크
```

---

## 라이선스

MIT
