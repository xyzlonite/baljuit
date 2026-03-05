# SPEC-006: 발주서 생성 및 발송

## Metadata

- **ID**: SPEC-006
- **Title**: 발주서 생성 및 발송
- **Status**: planned
- **Complexity**: 대
- **Dependencies**: SPEC-002, SPEC-003, SPEC-004, SPEC-005
- **Created**: 2026-03-05

## Overview

**MVP 핵심 기능.** 미발주 상태 주문을 공급업체별로 집계하여 발주서를 자동 생성하고, 엑셀로 출력하거나 이메일로 발송한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 날짜 범위를 선택하고 "발주서 생성"을 클릭하면, THEN 미발주(pending) 주문이 공급업체별로 집계된 발주서 초안이 생성되어야 한다
- **FR-002**: WHEN 발주서 초안이 생성되면, THEN 공급업체별 상품 목록, 수량, 금액이 표시되어야 한다
- **FR-003**: WHEN 셀러가 발주서 엑셀 다운로드를 클릭하면, THEN 공급업체별 발주서 형식의 엑셀 파일이 다운로드되어야 한다
- **FR-004**: WHEN 셀러가 발주서 이메일 발송을 확인하면, THEN 공급업체 이메일로 발주서 엑셀이 첨부된 이메일이 발송되어야 한다
- **FR-005**: WHEN 이메일 발송이 완료되면, THEN 관련 주문 상태가 pending → ordered로 변경되어야 한다
- **FR-006**: WHEN 발주서가 발송되면, THEN 발주서 이력(발송 시각, 수신 이메일, 총액)이 기록되어야 한다
- **FR-007**: WHEN 셀러가 발주서 목록을 조회하면, THEN 과거 발주 이력이 날짜순으로 표시되어야 한다
- **FR-008**: WHEN 공급업체 이메일이 등록되지 않은 경우, THEN 이메일 발송 버튼이 비활성화되고 경고가 표시되어야 한다
- **FR-009**: WHEN 무료 플랜 셀러의 월 발주서 이메일 발송이 10건을 초과하면, THEN 업그레이드 안내가 표시되어야 한다

### Non-Functional Requirements

- **NFR-001**: 발주서 생성 처리 시간 3초 이내 (1,000건 주문 기준)
- **NFR-002**: 이메일 발송 실패 시 재시도 로직 (최대 3회)
- **NFR-003**: 발주서 엑셀 파일 형식 표준화

## Acceptance Criteria

- [ ] 날짜 범위 선택 후 발주서 생성 버튼
- [ ] 공급업체별 발주서 초안 표시 (상품, 수량, 단가, 소계)
- [ ] 발주서 항목 수동 수정 가능 (수량 조정, 항목 제거)
- [ ] 공급업체별 엑셀 다운로드
- [ ] 공급업체 이메일 발송 (발주서 엑셀 첨부)
- [ ] 발송 후 주문 상태 자동 변경 (pending → ordered)
- [ ] 발주서 이력 목록 (날짜, 공급업체, 총액, 발송 여부)
- [ ] 단위 테스트: 집계 로직, 엑셀 생성 85%+ 커버리지
- [ ] E2E 테스트: 주문 업로드 → 발주서 생성 → 이메일 발송 전체 플로우

## Technical Scope

### DB Schema

```sql
purchase_orders (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  supplier_id uuid REFERENCES suppliers(id),
  status VARCHAR(50) DEFAULT 'draft',  -- draft, sent, confirmed
  total_amount DECIMAL(10,2),
  sent_at TIMESTAMP,
  sent_to_email VARCHAR(255),
  note TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

purchase_order_items (
  id uuid PRIMARY KEY,
  purchase_order_id uuid REFERENCES purchase_orders(id),
  product_id uuid REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2),
  subtotal DECIMAL(10,2),
  created_at TIMESTAMP
)

-- 발주서-주문 연결 (M:N)
purchase_order_orders (
  purchase_order_id uuid REFERENCES purchase_orders(id),
  order_id uuid REFERENCES orders(id),
  PRIMARY KEY (purchase_order_id, order_id)
)
```

### API Endpoints

```
POST /api/purchase-orders/generate
  Body: { startDate, endDate, supplierIds? }
  Response: PurchaseOrder[]  # 공급업체별 발주서 목록

GET  /api/purchase-orders              # 발주서 이력 목록
GET  /api/purchase-orders/[id]         # 발주서 상세
PUT  /api/purchase-orders/[id]         # 발주서 수정 (항목 조정)
POST /api/purchase-orders/[id]/send    # 이메일 발송
GET  /api/purchase-orders/[id]/excel   # 엑셀 다운로드
```

### Files to Create

```
src/
├── app/(dashboard)/purchase-orders/
│   ├── page.tsx                        # 발주서 이력 목록
│   ├── generate/page.tsx               # 발주서 생성 UI
│   └── [id]/page.tsx                   # 발주서 상세
├── app/api/purchase-orders/
│   ├── route.ts
│   ├── generate/route.ts
│   └── [id]/
│       ├── route.ts
│       ├── send/route.ts
│       └── excel/route.ts
├── components/purchase-orders/
│   ├── PurchaseOrderList.tsx
│   ├── GenerateForm.tsx                # 날짜 범위 선택
│   ├── PurchaseOrderPreview.tsx        # 발주서 초안 미리보기
│   └── SendEmailDialog.tsx
├── lib/
│   ├── db/queries/purchase-orders.ts
│   ├── services/purchase-order.service.ts
│   ├── excel/purchase-order.excel.ts   # SheetJS 엑셀 생성
│   ├── email/
│   │   ├── resend.ts
│   │   └── templates/purchase-order.tsx  # React Email 템플릿
│   └── validators/purchase-order.schema.ts
└── tests/
    ├── unit/
    │   ├── services/purchase-order.service.test.ts
    │   └── excel/purchase-order.excel.test.ts
    └── e2e/
        └── purchase-order-flow.spec.ts
```

### Excel Template Structure

```
발주서 엑셀 형식:
- 시트1: 발주서 (헤더: 업체명, 발주일, 담당자)
  - 컬럼: 상품코드, 상품명, 수량, 단가, 소계
  - 합계 행 포함
```

### Email Template

```
제목: [발주잇] {supplier_name} 발주서 - {date}
내용:
  - 발주 날짜, 발주잇 셀러명
  - 첨부: purchase-order-{date}.xlsx
```

## TDD Approach

### RED Phase - 집계 서비스

```typescript
describe('PurchaseOrderService', () => {
  describe('generateFromOrders', () => {
    it('미발주 주문을 공급업체별로 집계해야 한다', async () => {
      const orders = [
        { product: { supplier_id: 'supplier-1' }, quantity: 3 },
        { product: { supplier_id: 'supplier-1' }, quantity: 2 },
        { product: { supplier_id: 'supplier-2' }, quantity: 1 },
      ]
      const purchaseOrders = await service.generateFromOrders(userId, orders)
      expect(purchaseOrders).toHaveLength(2)
      expect(purchaseOrders[0].items).toHaveLength(2)
      expect(purchaseOrders[0].total_amount).toBe(expectedTotal)
    })

    it('같은 상품의 수량을 합산해야 한다', async () => {
      // 동일 공급업체, 동일 상품의 여러 주문
      const purchaseOrders = await service.generateFromOrders(userId, duplicateProductOrders)
      expect(purchaseOrders[0].items[0].quantity).toBe(totalQuantity)
    })
  })

  describe('sendEmail', () => {
    it('공급업체 이메일이 없으면 오류를 반환해야 한다', async () => {
      await expect(service.sendEmail(purchaseOrderId))
        .rejects.toThrow('Supplier email not configured')
    })

    it('이메일 발송 후 상태가 sent로 변경되어야 한다', async () => {
      await service.sendEmail(purchaseOrderId)
      const po = await service.findById(purchaseOrderId)
      expect(po.status).toBe('sent')
      expect(po.sent_at).toBeDefined()
    })
  })
})
```

### E2E Test Scenario

```typescript
// tests/e2e/purchase-order-flow.spec.ts
test('주문 임포트 → 발주서 생성 → 이메일 발송 전체 플로우', async ({ page }) => {
  // 1. 로그인
  await page.goto('/login')
  await loginWithTestAccount(page)

  // 2. 엑셀 파일 임포트
  await page.goto('/orders/import')
  await uploadTestExcelFile(page, 'smartstore-sample.xlsx')
  await page.click('button:text("임포트 확인")')
  await expect(page.locator('text=5건 임포트 완료')).toBeVisible()

  // 3. 발주서 생성
  await page.goto('/purchase-orders/generate')
  await selectDateRange(page, today, today)
  await page.click('button:text("발주서 생성")')
  await expect(page.locator('[data-testid="purchase-order-preview"]')).toBeVisible()

  // 4. 이메일 발송
  await page.click('button:text("이메일 발송")')
  await page.click('button:text("발송 확인")')
  await expect(page.locator('text=발주서가 발송되었습니다')).toBeVisible()
})
```
