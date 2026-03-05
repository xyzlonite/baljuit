# SPEC-011: 인더마켓 온누리몰 채널 연동

## Metadata

- **ID**: SPEC-011
- **Title**: 인더마켓 온누리몰 채널 연동 자동화
- **Status**: planned
- **Complexity**: 대
- **Dependencies**: SPEC-001, SPEC-004, SPEC-005, SPEC-006, SPEC-009
- **Created**: 2026-03-05
- **Target Platform**: https://inthemarket.co.kr/subAdmin/

## Overview

인더마켓 온누리몰(전통시장/소상공인 B2C 쇼핑몰) 입점 셀러 관리자 페이지와 발주잇을 연동한다.
Playwright 기반 브라우저 자동화로 subAdmin에서 주문/상품/리뷰 데이터를 수집하여 발주잇 워크플로우에 통합한다.

## Platform Analysis

**인더마켓 온누리몰 특징:**
- 서비스: 전통시장/소상공인 중심 B2C 온라인 쇼핑몰
- 결제: 온누리상품권, 농식품바우처, 수산상품권 지원
- 카테고리: 농산물, 축산물, 수산물, 가공식품, 생활용품 등
- subAdmin URL: https://inthemarket.co.kr/subAdmin/
- 연락처: 02-6011-8011

**자동화 대상:**
1. 상품관리 → 발주잇 products 동기화
2. 주문/배송 → 발주잇 orders 자동 임포트
3. 리뷰/문의 → 발주잇 cs_memos 알림

## Requirements (EARS Format)

### Functional Requirements

#### 인증 관리
- **FR-001**: WHEN 연동 설정에 인더마켓 계정 정보를 저장하면, THEN 자격증명이 암호화되어 DB에 저장되어야 한다
- **FR-002**: WHEN Playwright가 subAdmin에 로그인하면, THEN 세션이 유효한 동안 쿠키를 재사용해야 한다
- **FR-003**: WHEN 세션이 만료되면, THEN 자동으로 재로그인을 시도해야 한다

#### 주문 자동 수집
- **FR-004**: WHEN Cron이 실행되면 (기본: 30분 간격), THEN subAdmin 주문 목록을 수집하여 발주잇 orders 테이블에 저장해야 한다
- **FR-005**: WHEN 이미 존재하는 주문번호가 수집되면, THEN 중복 없이 상태만 업데이트되어야 한다
- **FR-006**: WHEN 새 주문이 수집되면, THEN 해당 상품의 공급업체 정보를 기반으로 발주서 생성 대상에 포함되어야 한다
- **FR-007**: WHEN 주문 상태가 인더마켓에서 변경되면 (배송중, 배송완료 등), THEN 발주잇 orders 상태도 동기화되어야 한다

#### 상품 동기화
- **FR-008**: WHEN 셀러가 상품 동기화를 실행하면, THEN 인더마켓 상품 목록이 발주잇 products로 가져와져야 한다
- **FR-009**: WHEN 인더마켓 상품명이 내부 SKU와 다르면, THEN channel_product_mappings에 'inthemarket' 채널로 매핑되어야 한다

#### 리뷰/문의 알림
- **FR-010**: WHEN Cron이 새 리뷰/문의를 감지하면, THEN 발주잇 cs_memos 테이블에 저장되고 이메일/알림이 발송되어야 한다
- **FR-011**: WHEN CS 메모에서 인더마켓 문의에 답변하면, THEN subAdmin에 답변이 자동 등록되어야 한다 (선택적)

#### 설정 관리
- **FR-012**: WHEN 셀러가 연동 설정 페이지에 접근하면, THEN 인더마켓 계정 정보, 동기화 주기, 자동화 ON/OFF를 설정할 수 있어야 한다
- **FR-013**: WHEN 자동화가 실패하면, THEN 오류 이력이 기록되고 셀러에게 알림이 발송되어야 한다

### Non-Functional Requirements

- **NFR-001**: Playwright 실행은 서버리스 환경(Vercel)에서 경량 chromium 사용
- **NFR-002**: 자격증명은 AES-256 암호화 후 DB 저장
- **NFR-003**: 동기화 실패 시 재시도 최대 3회
- **NFR-004**: 동기화 로그 30일 보관
- **NFR-005**: 인더마켓 사이트 변경 시 파서 업데이트 필요 (취약성 문서화)

## Acceptance Criteria

- [ ] 인더마켓 계정 연동 설정 UI (암호화 저장)
- [ ] 로그인 자동화 (Playwright, 세션 재사용)
- [ ] 주문 자동 수집 (Vercel Cron, 30분 간격)
- [ ] 수집된 주문이 발주잇 orders 테이블에 저장
- [ ] 상품 동기화 (수동 트리거)
- [ ] channel_product_mappings에 'inthemarket' 채널 자동 매핑
- [ ] 리뷰/문의 수집 → cs_memos 저장 + 알림
- [ ] 동기화 이력/로그 UI
- [ ] 오류 발생 시 이메일 알림
- [ ] 단위 테스트: 파서/매퍼 85%+ 커버리지
- [ ] E2E 테스트: 연동 설정 → 동기화 실행 플로우

## Technical Scope

### Architecture Overview

```
발주잇 (Next.js 15)
├── Vercel Cron (30분)
│   └── POST /api/cron/inthemarket-sync
│       └── InthemarketSyncService
│           ├── PlaywrightSession (서버리스 chromium)
│           │   ├── login() → 세션 쿠키
│           │   ├── fetchOrders() → 주문 목록
│           │   ├── fetchProducts() → 상품 목록
│           │   └── fetchReviews() → 리뷰/문의
│           └── 발주잇 DB 저장
│               ├── orders 테이블
│               ├── channel_product_mappings
│               └── cs_memos
```

### DB Schema

```sql
-- 채널 연동 설정
channel_integrations (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  channel VARCHAR(50) NOT NULL,           -- 'inthemarket'
  credentials_encrypted TEXT,             -- AES-256 암호화 (id + pw)
  sync_interval_minutes INTEGER DEFAULT 30,
  auto_sync_enabled BOOLEAN DEFAULT false,
  last_synced_at TIMESTAMP,
  last_sync_status VARCHAR(50),           -- 'success', 'failed', 'running'
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, channel)
)

-- 동기화 이력
sync_logs (
  id uuid PRIMARY KEY,
  integration_id uuid REFERENCES channel_integrations(id),
  sync_type VARCHAR(50),                  -- 'orders', 'products', 'reviews'
  status VARCHAR(50),                     -- 'success', 'failed', 'partial'
  orders_synced INTEGER DEFAULT 0,
  orders_skipped INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP
)
```

### Files to Create

```
src/
├── app/(dashboard)/integrations/
│   ├── page.tsx                          # 연동 목록
│   └── inthemarket/
│       ├── page.tsx                      # 인더마켓 설정
│       └── logs/page.tsx                 # 동기화 이력
├── app/api/
│   ├── integrations/
│   │   ├── route.ts
│   │   └── inthemarket/
│   │       ├── route.ts                  # 연동 설정 CRUD
│   │       ├── sync/route.ts             # 수동 동기화 트리거
│   │       └── test/route.ts             # 연결 테스트
│   └── cron/
│       └── inthemarket-sync/route.ts     # Vercel Cron
├── components/integrations/
│   ├── IntegrationCard.tsx
│   ├── InthemarketSettings.tsx
│   └── SyncLogTable.tsx
├── lib/
│   ├── integrations/
│   │   └── inthemarket/
│   │       ├── session.ts                # Playwright 세션 관리
│   │       ├── scrapers/
│   │       │   ├── orders.scraper.ts     # 주문 스크래퍼
│   │       │   ├── products.scraper.ts   # 상품 스크래퍼
│   │       │   └── reviews.scraper.ts    # 리뷰/문의 스크래퍼
│   │       ├── mappers/
│   │       │   ├── order.mapper.ts       # 인더마켓 주문 → 발주잇 Order
│   │       │   ├── product.mapper.ts     # 인더마켓 상품 → 발주잇 Product
│   │       │   └── review.mapper.ts      # 인더마켓 리뷰 → 발주잇 CsMemo
│   │       ├── sync.service.ts           # 동기화 오케스트레이터
│   │       └── types.ts                  # 인더마켓 데이터 타입
│   ├── crypto/
│   │   └── credentials.ts               # AES-256 암호화/복호화
│   └── db/queries/
│       ├── integrations.ts
│       └── sync-logs.ts
└── tests/
    ├── unit/
    │   └── integrations/inthemarket/
    │       ├── order.mapper.test.ts
    │       ├── product.mapper.test.ts
    │       └── review.mapper.test.ts
    └── e2e/
        └── inthemarket-integration.spec.ts
```

### Playwright Configuration

```typescript
// lib/integrations/inthemarket/session.ts
import chromium from '@sparticuz/chromium'  // 서버리스 경량 chromium
import { chromium as playwright } from 'playwright-core'

const SUBADMIN_URL = 'https://inthemarket.co.kr/subAdmin/'
const LOGIN_SELECTORS = {
  id: 'input[name="adminId"]',       // 확인 필요
  pw: 'input[name="adminPw"]',       // 확인 필요
  submit: 'button[type="submit"]',
}

export async function createInthemarketSession(credentials: {
  id: string
  pw: string
}): Promise<InthemarketSession> {
  const browser = await playwright.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
    headless: true,
  })
  // 로그인 후 쿠키 반환
}
```

### Data Mapping

```typescript
// 인더마켓 주문 → 발주잇 Order 매핑
interface InthemarketOrder {
  orderNo: string
  orderDate: string
  buyerName: string
  buyerPhone: string
  receiverAddress: string
  productName: string
  quantity: number
  price: number
  status: string  // '결제완료', '배송중', '배송완료' 등
}

// 발주잇 order 생성 시:
// channel: 'inthemarket'
// channel_order_id: orderNo
// status: mapStatus(inthemarket.status)
```

### Vercel Cron Configuration

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/inthemarket-sync",
      "schedule": "*/30 * * * *"
    }
  ]
}
```

## TDD Approach

### RED Phase - Order Mapper

```typescript
// tests/unit/integrations/inthemarket/order.mapper.test.ts
describe('InthemarketOrderMapper', () => {
  it('인더마켓 주문을 발주잇 Order로 변환해야 한다', () => {
    const inthemarket = mockInthemarketOrder()
    const order = mapper.toOrder(inthemarket)
    expect(order.channel).toBe('inthemarket')
    expect(order.channel_order_id).toBe(inthemarket.orderNo)
    expect(order.buyer_name).toBe(inthemarket.buyerName)
  })

  it('인더마켓 상태를 발주잇 상태로 매핑해야 한다', () => {
    expect(mapper.mapStatus('결제완료')).toBe('pending')
    expect(mapper.mapStatus('배송중')).toBe('shipped')
    expect(mapper.mapStatus('배송완료')).toBe('completed')
    expect(mapper.mapStatus('취소')).toBe('cancelled')
  })
})
```

### E2E Test Scenario

```typescript
test('인더마켓 연동 설정 → 동기화 실행 → 주문 확인', async ({ page }) => {
  // 1. 연동 설정
  await page.goto('/integrations/inthemarket')
  await page.fill('[name="channelId"]', testCredentials.id)
  await page.fill('[name="channelPw"]', testCredentials.pw)
  await page.click('button:text("연결 테스트")')
  await expect(page.locator('text=연결 성공')).toBeVisible()

  // 2. 수동 동기화 실행
  await page.click('button:text("지금 동기화")')
  await expect(page.locator('text=동기화 완료')).toBeVisible()

  // 3. 주문 확인
  await page.goto('/orders')
  await page.locator('text=inthemarket').first().waitFor()
})
```

## Implementation Notes

### Playwright on Vercel Serverless

```bash
pnpm add playwright-core @sparticuz/chromium
```

- `@sparticuz/chromium`: Vercel/Lambda용 경량 Chromium (~50MB)
- `playwright-core`: 브라우저 번들 없이 playwright API만 사용
- 메모리: 최소 1024MB 권장 (Vercel Pro 필요)
- 대안: Railway/Render 사용 시 일반 Playwright 사용 가능

### Security Considerations

- 자격증명 암호화: `crypto.subtle` (Web Crypto API) + AES-256-GCM
- 암호화 키: 환경변수 `CREDENTIAL_ENCRYPTION_KEY`
- 세션 쿠키: 메모리에만 보관, DB에 저장하지 않음

### Scraper Fragility Warning

```
@MX:WARN: [AUTO] 인더마켓 사이트 구조 변경 시 스크래퍼가 깨질 수 있음
@MX:REASON: CSS 셀렉터 기반 스크래핑은 DOM 구조 의존성이 있음
@MX:NOTE: 셀렉터를 .moai/config/sections/inthemarket-selectors.yaml에 분리하여 관리
```

### Alternative: Excel Export

인더마켓 subAdmin이 주문 엑셀 내보내기를 지원한다면:
- SPEC-005 채널 파서에 'inthemarket' 추가
- `src/lib/parsers/inthemarket.parser.ts` 구현
- Playwright 자동화 없이 수동 임포트 가능 (더 안정적)

**우선순위**: 엑셀 내보내기 지원 여부 확인 후 결정

## Risk Assessment

| 리스크 | 가능성 | 영향 | 완화 방법 |
|--------|--------|------|----------|
| 인더마켓 DOM 구조 변경 | 높음 | 서비스 중단 | 셀렉터 외부화, 모니터링 |
| Vercel 서버리스 메모리 초과 | 중간 | 동기화 실패 | Railway 대안 검토 |
| 로그인 차단 (봇 탐지) | 중간 | 연동 불가 | User-Agent 설정, 딜레이 추가 |
| 세션 만료 | 낮음 | 임시 중단 | 자동 재로그인 로직 |

## Roadmap Position

SPEC-011은 SPEC-001~006 완료 후 구현:
1. SPEC-001~006: 기반 인프라 + 발주서 생성 핵심 기능
2. SPEC-011: 인더마켓 자동화 연동 (발주잇 핵심 가치 극대화)

SPEC-011 완료 시 전체 자동화 플로우:
```
인더마켓 주문 자동 수집 (30분) → 발주잇 DB 저장 → 공급업체별 발주서 생성 → 이메일 자동 발송
```
