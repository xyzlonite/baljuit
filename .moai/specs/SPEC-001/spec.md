# SPEC-001: 프로젝트 초기 설정

## Metadata

- **ID**: SPEC-001
- **Title**: 프로젝트 초기 설정
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: 없음
- **Created**: 2026-03-05

## Overview

Next.js 15 + TypeScript + Drizzle ORM + PostgreSQL + Auth.js v5 기반의 발주잇 프로젝트 기반 인프라를 구축한다. 개발 서버, 테스트 환경, CI 파이프라인까지 완전한 개발 환경을 설정한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 개발자가 `pnpm dev`를 실행하면, THEN 개발 서버가 localhost:3000에서 정상 실행되어야 한다
- **FR-002**: WHEN 개발자가 `pnpm test`를 실행하면, THEN Vitest 테스트 러너가 실행되고 초기 설정 테스트가 통과되어야 한다
- **FR-003**: WHEN 사용자가 `/login`에 접근하면, THEN 이메일/패스워드 로그인 폼이 표시되어야 한다
- **FR-004**: WHEN 사용자가 올바른 인증 정보를 입력하면, THEN Auth.js가 세션을 생성하고 대시보드로 리다이렉트되어야 한다
- **FR-005**: WHEN 미인증 사용자가 `/` (대시보드)에 접근하면, THEN `/login`으로 리다이렉트되어야 한다
- **FR-006**: WHEN 개발자가 `pnpm db:push`를 실행하면, THEN Drizzle이 PostgreSQL 스키마를 적용해야 한다
- **FR-007**: WHEN GitHub에 PR이 생성되면, THEN GitHub Actions CI가 lint + test를 실행해야 한다

### Non-Functional Requirements

- **NFR-001**: TypeScript strict mode 활성화
- **NFR-002**: ESLint + Prettier 설정
- **NFR-003**: Husky pre-commit 훅 (lint-staged)
- **NFR-004**: 환경변수 `.env.local` 템플릿 제공

## Acceptance Criteria

- [ ] `pnpm dev` 실행 시 localhost:3000 정상 접근
- [ ] `pnpm build` 빌드 오류 없음
- [ ] `pnpm test` 실행 시 초기 테스트 통과
- [ ] `/login` 페이지 접근 및 이메일/패스워드 로그인 동작
- [ ] 로그인 후 대시보드(`/`) 리다이렉트
- [ ] 미인증 시 `/login` 리다이렉트 (미들웨어)
- [ ] `pnpm db:push` 실행 시 스키마 적용 성공
- [ ] `.env.example` 파일 존재
- [ ] GitHub Actions 워크플로우 파일 존재

## Technical Scope

### Files to Create

```
├── package.json                    # pnpm 의존성
├── tsconfig.json                   # TypeScript 설정
├── next.config.ts                  # Next.js 설정
├── drizzle.config.ts               # Drizzle Kit 설정
├── vitest.config.ts                # Vitest 설정
├── .env.example                    # 환경변수 템플릿
├── .eslintrc.json                  # ESLint 설정
├── .prettierrc                     # Prettier 설정
├── .github/workflows/ci.yml        # GitHub Actions CI
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root Layout
│   │   ├── globals.css
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   └── (dashboard)/
│   │       ├── layout.tsx
│   │       └── page.tsx            # 대시보드 홈 (placeholder)
│   ├── lib/
│   │   ├── auth.ts                 # Auth.js v5 설정
│   │   └── db/
│   │       ├── schema.ts           # 초기 스키마 (users 테이블)
│   │       └── index.ts
│   └── middleware.ts               # 인증 미들웨어
└── tests/
    └── unit/
        └── setup.test.ts           # 환경 설정 검증 테스트
```

### DB Schema (Initial)

```sql
-- users 테이블 (Auth.js 연동)
users (id, email, name, company_name, plan, created_at, updated_at)

-- Auth.js 필수 테이블 (Drizzle Adapter)
accounts, sessions, verification_tokens
```

### Key Dependencies

```json
{
  "next": "^15.0.0",
  "react": "^19.0.0",
  "typescript": "^5.0.0",
  "drizzle-orm": "latest",
  "drizzle-kit": "latest",
  "@auth/drizzle-adapter": "latest",
  "next-auth": "^5.0.0-beta",
  "pg": "latest",
  "zod": "^3.0.0",
  "tailwindcss": "^4.0.0",
  "vitest": "latest",
  "@testing-library/react": "latest",
  "@playwright/test": "latest"
}
```

## TDD Approach

### RED Phase

```typescript
// tests/unit/setup.test.ts
import { describe, it, expect } from 'vitest'

describe('프로젝트 초기 설정', () => {
  it('환경변수 DATABASE_URL이 설정되어야 한다', () => {
    expect(process.env.DATABASE_URL).toBeDefined()
  })

  it('환경변수 AUTH_SECRET이 설정되어야 한다', () => {
    expect(process.env.AUTH_SECRET).toBeDefined()
  })
})
```

### GREEN Phase

- 환경변수 설정 후 테스트 통과
- Auth.js 설정 및 미들웨어 구현
- 로그인 페이지 구현

### REFACTOR Phase

- 타입 안전성 검증 (TypeScript strict)
- ESLint 오류 제거

## Implementation Notes

- Auth.js v5 (next-auth@5 beta) 사용 - `auth()` 함수 패턴
- Drizzle Adapter for Auth.js 사용 (`@auth/drizzle-adapter`)
- PostgreSQL 연결: Neon serverless 또는 로컬 Docker
- shadcn/ui CLI로 기본 컴포넌트 초기화: `npx shadcn@latest init`
