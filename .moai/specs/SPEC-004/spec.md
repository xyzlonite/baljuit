# SPEC-004: 주문 수동 등록 및 목록

## Metadata

- **ID**: SPEC-004
- **Title**: 주문 수동 등록 및 목록
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: SPEC-002, SPEC-003
- **Created**: 2026-03-05

## Overview

주문을 수동으로 등록하고, 목록 조회, 필터링, 상태 관리 기능을 구현한다. SPEC-005의 엑셀 임포트와 동일한 데이터 구조를 공유한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 주문 정보(채널, 구매자, 상품, 수량)를 입력하면, THEN 주문이 등록되어야 한다
- **FR-002**: WHEN 셀러가 주문 목록에 접근하면, THEN 날짜/채널/상태로 필터링 가능한 목록이 표시되어야 한다
- **FR-003**: WHEN 셀러가 주문 상태를 변경하면 (pending → ordered → shipped), THEN 상태가 업데이트되어야 한다
- **FR-004**: WHEN 셀러가 주문 상세를 조회하면, THEN 주문 상품 목록과 총액이 표시되어야 한다
- **FR-005**: WHEN 셀러가 날짜 범위로 필터링하면, THEN 해당 기간의 주문만 표시되어야 한다
- **FR-006**: WHEN 셀러가 특정 채널로 필터링하면, THEN 해당 채널 주문만 표시되어야 한다
- **FR-007**: WHEN 무료 플랜 셀러의 월 주문이 100건을 초과하면, THEN 신규 주문 등록이 제한되어야 한다

### Non-Functional Requirements

- **NFR-001**: 주문 목록 1,000건 기준 3초 이내 로딩
- **NFR-002**: 주문 상태 변경 이력 추적

## Acceptance Criteria

- [ ] 주문 수동 등록 폼 (채널, 구매자명, 연락처, 상품 선택, 수량)
- [ ] 주문 목록 (날짜, 채널, 상태, 구매자, 총액)
- [ ] 날짜/채널/상태 필터
- [ ] 주문 상태 변경 (pending → ordered → shipped → completed)
- [ ] 주문 상세 (주문 상품 목록)
- [ ] 플랜 제한 검증 (무료: 월 100건)
- [ ] 단위 테스트 85%+ 커버리지

## Technical Scope

### DB Schema

```sql
orders (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  channel VARCHAR(50) NOT NULL,  -- 'smartstore', 'coupang', 'manual', etc.
  channel_order_id VARCHAR(100),  -- 채널 주문번호
  status VARCHAR(50) DEFAULT 'pending',  -- pending, ordered, shipped, completed, cancelled
  buyer_name VARCHAR(100),
  buyer_phone VARCHAR(50),
  buyer_address TEXT,
  total_amount DECIMAL(10,2),
  ordered_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

order_items (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id),
  product_id uuid REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,  -- 주문 당시 상품명 스냅샷
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2),
  supply_price DECIMAL(10,2),
  created_at TIMESTAMP
)
```

### API Endpoints

```
GET    /api/orders                # 주문 목록 (필터/페이지네이션)
POST   /api/orders                # 주문 등록
GET    /api/orders/[id]           # 주문 상세
PUT    /api/orders/[id]           # 주문 수정
DELETE /api/orders/[id]           # 주문 취소
PATCH  /api/orders/[id]/status    # 상태 변경
```

### Files to Create

```
src/
├── app/(dashboard)/orders/
│   ├── page.tsx              # 주문 목록
│   ├── new/page.tsx          # 수동 등록
│   └── [id]/page.tsx         # 주문 상세
├── app/api/orders/
│   ├── route.ts
│   └── [id]/
│       ├── route.ts
│       └── status/route.ts
├── components/orders/
│   ├── OrderTable.tsx
│   ├── OrderForm.tsx
│   ├── OrderFilters.tsx
│   └── OrderStatusBadge.tsx
├── lib/
│   ├── db/queries/orders.ts
│   ├── services/order.service.ts
│   └── validators/order.schema.ts
└── tests/unit/
    └── services/order.service.test.ts
```

## TDD Approach

### RED Phase

```typescript
describe('OrderService', () => {
  it('주문을 생성하고 총액을 계산해야 한다', async () => {
    const order = await orderService.create(userId, orderData)
    expect(order.total_amount).toBe(expectedTotal)
  })

  it('상태를 순차적으로만 변경할 수 있어야 한다', async () => {
    await expect(
      orderService.updateStatus(orderId, 'shipped')  // pending -> shipped 불가
    ).rejects.toThrow('Invalid status transition')
  })

  it('무료 플랜 월 100건 초과 시 오류를 반환해야 한다', async () => {
    await expect(orderService.create(freePlanUser, data))
      .rejects.toThrow('Monthly order limit exceeded')
  })
})
```
