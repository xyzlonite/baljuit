# Tech Stack: 발주잇 (Baljuit)

## Core Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Framework | Next.js | 15.x | App Router, SSR, API Routes |
| Language | TypeScript | 5.x | 타입 안전성 |
| UI Library | React | 19.x | UI 컴포넌트 |
| Styling | Tailwind CSS | 4.x | 유틸리티 CSS |
| UI Components | shadcn/ui | latest | 재사용 가능한 UI 컴포넌트 |
| ORM | Drizzle ORM | latest | 타입 안전 DB 쿼리 |
| Database | PostgreSQL | 16.x | 주 데이터베이스 |
| Auth | Auth.js (NextAuth) | v5 | 인증/세션 관리 |
| Validation | Zod | 3.x | 스키마 검증 |

## File Processing

| Technology | Purpose |
|-----------|---------|
| SheetJS (xlsx) | 엑셀 파일 파싱 및 생성 |
| papaparse | CSV 파싱 |

## Email & Communication

| Technology | Purpose |
|-----------|---------|
| Resend | 트랜잭셔널 이메일 발송 (발주서 발송) |
| React Email | 이메일 템플릿 작성 |

## Testing

| Technology | Purpose |
|-----------|---------|
| Vitest | 단위/통합 테스트 러너 |
| Testing Library | React 컴포넌트 테스트 |
| Playwright | E2E 브라우저 테스트 |
| MSW (Mock Service Worker) | API 목킹 |

## Infrastructure & Deployment

| Technology | Purpose |
|-----------|---------|
| Vercel | 배포 플랫폼 (Edge Functions 지원) |
| Neon / Supabase | PostgreSQL 호스팅 (무료 티어 가용) |
| GitHub Actions | CI/CD 파이프라인 |

## Development Tools

| Technology | Purpose |
|-----------|---------|
| pnpm | 패키지 매니저 |
| ESLint | 코드 린팅 |
| Prettier | 코드 포맷팅 |
| Drizzle Kit | DB 마이그레이션 도구 |
| Husky + lint-staged | Git 훅 (커밋 전 검사) |

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...

# Auth.js
AUTH_SECRET=...
AUTH_GOOGLE_ID=...          # Google OAuth (선택)
AUTH_GOOGLE_SECRET=...

# Email (Resend)
RESEND_API_KEY=...
EMAIL_FROM=noreply@baljuit.com

# App
NEXT_PUBLIC_APP_URL=https://baljuit.com
```

## Key Constraints

- **PostgreSQL 스키마**: Drizzle ORM으로 타입 안전 접근
- **File Uploads**: Next.js Route Handler에서 multipart/form-data 처리
- **Excel Generation**: 서버 사이드에서 SheetJS로 생성 후 스트리밍 반환
- **Email Rate Limits**: Resend 무료 티어 100건/일, 프로 티어 무제한
- **Auth Strategy**: Email/Password 기본, Google OAuth 선택
