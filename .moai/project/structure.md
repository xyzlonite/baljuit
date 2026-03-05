# Project Structure: 발주잇 (Baljuit)

## Directory Layout

```
orders/
├── src/
│   ├── app/                          # Next.js 15 App Router
│   │   ├── (auth)/                   # 인증 라우트 그룹
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/              # 대시보드 라우트 그룹
│   │   │   ├── layout.tsx            # 사이드바 + 헤더 레이아웃
│   │   │   ├── page.tsx              # 대시보드 홈
│   │   │   ├── orders/               # 주문 관리
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   └── import/page.tsx   # 엑셀/CSV 임포트
│   │   │   ├── products/             # 상품/SKU 관리
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── suppliers/            # 공급업체 관리
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   └── purchase-orders/      # 발주서 관리
│   │   │       ├── page.tsx
│   │   │       ├── [id]/page.tsx
│   │   │       └── generate/page.tsx  # 발주서 생성
│   │   ├── api/                      # API Route Handlers
│   │   │   ├── auth/[...nextauth]/   # Auth.js 핸들러
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   ├── suppliers/
│   │   │   └── purchase-orders/
│   │   ├── globals.css
│   │   └── layout.tsx                # Root Layout
│   ├── components/                   # UI 컴포넌트
│   │   ├── ui/                       # shadcn/ui 기본 컴포넌트
│   │   ├── orders/                   # 주문 관련 컴포넌트
│   │   ├── products/                 # 상품 관련 컴포넌트
│   │   ├── suppliers/                # 공급업체 관련 컴포넌트
│   │   ├── purchase-orders/          # 발주서 관련 컴포넌트
│   │   └── layout/                   # 레이아웃 컴포넌트 (사이드바, 헤더)
│   ├── lib/
│   │   ├── db/                       # Drizzle ORM
│   │   │   ├── schema.ts             # DB 스키마 정의
│   │   │   ├── migrations/           # 마이그레이션 파일
│   │   │   ├── queries/              # 쿼리 함수
│   │   │   └── index.ts              # DB 인스턴스
│   │   ├── parsers/                  # 채널별 엑셀/CSV 파서
│   │   │   ├── smartstore.ts
│   │   │   ├── coupang.ts
│   │   │   ├── gmarket.ts
│   │   │   └── types.ts
│   │   ├── services/                 # 비즈니스 로직
│   │   │   ├── order.service.ts
│   │   │   ├── product.service.ts
│   │   │   ├── supplier.service.ts
│   │   │   └── purchase-order.service.ts
│   │   ├── email/                    # 이메일 발송 (Resend)
│   │   │   ├── templates/
│   │   │   └── resend.ts
│   │   ├── excel/                    # 엑셀 생성 (SheetJS)
│   │   │   └── purchase-order.ts
│   │   ├── validators/               # Zod 스키마
│   │   │   ├── order.schema.ts
│   │   │   ├── product.schema.ts
│   │   │   ├── supplier.schema.ts
│   │   │   └── purchase-order.schema.ts
│   │   └── auth.ts                   # Auth.js 설정
│   └── types/                        # 공통 타입 정의
├── tests/
│   ├── unit/                         # Vitest 단위 테스트
│   │   ├── parsers/
│   │   ├── services/
│   │   └── validators/
│   ├── integration/                  # API 통합 테스트
│   └── e2e/                          # Playwright E2E 테스트
│       ├── auth.spec.ts
│       ├── orders.spec.ts
│       └── purchase-orders.spec.ts
├── drizzle.config.ts                 # Drizzle 설정
├── next.config.ts
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Key Architectural Decisions

- **App Router**: Next.js 15 App Router 사용, Server Components 기본
- **Route Groups**: `(auth)`, `(dashboard)` 그룹으로 레이아웃 분리
- **API Layer**: Next.js Route Handlers (서버 액션 병행 사용 가능)
- **DB Access**: Drizzle ORM 쿼리 함수를 서비스 레이어에서만 호출
- **File Processing**: SheetJS는 서버 사이드에서만 실행 (메모리 최적화)
