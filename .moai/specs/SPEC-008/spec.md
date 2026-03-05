# SPEC-008: 정산/매입 추적

## Metadata

- **ID**: SPEC-008
- **Title**: 정산/매입 추적
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: SPEC-006
- **Created**: 2026-03-05

## Overview

발주서 기반 매입 내역 추적, 월별 정산 계산, 상품별 마진 분석 기능을 구현한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 정산 페이지에 접근하면, THEN 월별 매입 총액과 매출 총액이 표시되어야 한다
- **FR-002**: WHEN 셀러가 상품별 마진을 조회하면, THEN (판매가 - 공급가) 기반 마진율이 표시되어야 한다
- **FR-003**: WHEN 셀러가 공급업체별 매입을 조회하면, THEN 월별 공급업체별 매입 집계가 표시되어야 한다
- **FR-004**: WHEN 셀러가 정산 데이터를 엑셀로 내보내기 하면, THEN 월별 매입/매출 데이터가 엑셀로 다운로드되어야 한다

### Non-Functional Requirements

- **NFR-001**: 마진율 계산 시 공급가 0원 처리 (N/A 표시)

## Acceptance Criteria

- [ ] 월별 매입/매출 요약 카드
- [ ] 상품별 마진율 테이블
- [ ] 공급업체별 월별 매입 집계
- [ ] 정산 데이터 엑셀 내보내기
- [ ] 단위 테스트 85%+ 커버리지

## Technical Scope

### API Endpoints

```
GET /api/settlements/monthly
  Query: { year, month }
  Response: {
    totalPurchase: number,
    totalSales: number,
    bySupplier: { supplier: string, amount: number }[],
    byProduct: { product: string, margin: number, marginRate: number }[]
  }

GET /api/settlements/export
  Query: { startDate, endDate }
  Response: Excel file stream
```

### Files to Create

```
src/
├── app/(dashboard)/settlements/
│   └── page.tsx
├── app/api/settlements/
│   ├── monthly/route.ts
│   └── export/route.ts
├── components/settlements/
│   ├── MonthlyStats.tsx
│   ├── MarginTable.tsx
│   └── SupplierSettlement.tsx
├── lib/
│   ├── db/queries/settlements.ts
│   └── services/settlement.service.ts
└── tests/unit/
    └── services/settlement.service.test.ts
```
