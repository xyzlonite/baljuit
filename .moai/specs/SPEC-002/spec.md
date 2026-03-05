# SPEC-002: 상품/SKU 관리 CRUD

## Metadata

- **ID**: SPEC-002
- **Title**: 상품/SKU 관리 CRUD
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: SPEC-001
- **Created**: 2026-03-05

## Overview

상품(SKU) 등록, 수정, 삭제, 목록 조회 기능을 구현한다. 채널별 상품명 매핑(스마트스토어/쿠팡 상품명 → 내부 SKU)과 공급업체 연결을 포함한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 상품명, SKU코드, 공급업체, 공급가, 판매가를 입력하면, THEN 상품이 등록되어야 한다
- **FR-002**: WHEN 셀러가 상품 목록 페이지에 접근하면, THEN 자신의 상품 목록이 페이지네이션과 함께 표시되어야 한다
- **FR-003**: WHEN 셀러가 상품 수정 폼을 저장하면, THEN 변경된 정보가 DB에 반영되어야 한다
- **FR-004**: WHEN 셀러가 상품 삭제를 확인하면, THEN 상품과 연관 채널 매핑이 삭제되어야 한다
- **FR-005**: WHEN 셀러가 채널 매핑을 추가하면, THEN 채널명 + 채널 상품명이 상품에 연결되어야 한다
- **FR-006**: WHEN 셀러가 상품 검색어를 입력하면, THEN 상품명/SKU로 필터링된 결과가 표시되어야 한다
- **FR-007**: WHEN 무료 플랜 셀러가 50개 초과 상품을 등록하려 하면, THEN 업그레이드 안내 메시지가 표시되어야 한다

### Non-Functional Requirements

- **NFR-001**: 상품 목록 로딩 시간 2초 이내
- **NFR-002**: SKU 코드 중복 검증 (사용자별 유니크)
- **NFR-003**: 공급가/판매가 음수 입력 방지

## Acceptance Criteria

- [ ] 상품 등록 폼 (상품명, SKU, 공급업체 선택, 공급가, 판매가)
- [ ] 상품 목록 테이블 (페이지네이션, 검색)
- [ ] 상품 수정 (인라인 또는 모달)
- [ ] 상품 삭제 (확인 다이얼로그)
- [ ] 채널 매핑 추가/삭제 (상품 상세 내)
- [ ] 플랜 제한 검증 (무료: 50개)
- [ ] 단위 테스트: 서비스 레이어 85%+ 커버리지
- [ ] 통합 테스트: CRUD API 엔드포인트

## Technical Scope

### DB Schema

```sql
products (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  sku VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  supplier_id uuid REFERENCES suppliers(id),
  supply_price DECIMAL(10,2),
  selling_price DECIMAL(10,2),
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, sku)
)

channel_product_mappings (
  id uuid PRIMARY KEY,
  product_id uuid REFERENCES products(id),
  channel VARCHAR(50) NOT NULL,  -- 'smartstore', 'coupang', 'gmarket', etc.
  channel_product_name VARCHAR(255) NOT NULL,
  channel_product_id VARCHAR(100),
  created_at TIMESTAMP
)
```

### API Endpoints

```
GET    /api/products              # 상품 목록 (페이지네이션, 검색)
POST   /api/products              # 상품 등록
GET    /api/products/[id]         # 상품 상세
PUT    /api/products/[id]         # 상품 수정
DELETE /api/products/[id]         # 상품 삭제
POST   /api/products/[id]/mappings    # 채널 매핑 추가
DELETE /api/products/[id]/mappings/[mappingId]  # 채널 매핑 삭제
```

### Files to Create

```
src/
├── app/(dashboard)/products/
│   ├── page.tsx                  # 상품 목록
│   ├── [id]/page.tsx             # 상품 상세/수정
│   └── new/page.tsx              # 상품 등록
├── app/api/products/
│   ├── route.ts
│   └── [id]/
│       ├── route.ts
│       └── mappings/route.ts
├── components/products/
│   ├── ProductTable.tsx
│   ├── ProductForm.tsx
│   └── ChannelMappingForm.tsx
├── lib/
│   ├── db/queries/products.ts
│   ├── services/product.service.ts
│   └── validators/product.schema.ts
└── tests/unit/
    ├── services/product.service.test.ts
    └── validators/product.schema.test.ts
```

## TDD Approach

### RED Phase - Service Layer

```typescript
// tests/unit/services/product.service.test.ts
describe('ProductService', () => {
  describe('createProduct', () => {
    it('유효한 데이터로 상품을 생성해야 한다', async () => {
      const result = await productService.create(mockUserId, validProductData)
      expect(result.sku).toBe(validProductData.sku)
    })

    it('중복 SKU 등록 시 오류를 반환해야 한다', async () => {
      await expect(
        productService.create(mockUserId, duplicateSkuData)
      ).rejects.toThrow('SKU already exists')
    })

    it('무료 플랜에서 50개 초과 시 오류를 반환해야 한다', async () => {
      await expect(
        productService.create(freePlanUserId, newProductData)
      ).rejects.toThrow('Plan limit exceeded')
    })
  })
})
```
