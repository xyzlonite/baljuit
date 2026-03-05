# SPEC-007: 대시보드

## Metadata

- **ID**: SPEC-007
- **Title**: 대시보드
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: SPEC-004, SPEC-006
- **Created**: 2026-03-05

## Overview

주문 현황, 채널별 통계, 미발주 알림을 한눈에 볼 수 있는 대시보드를 구현한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 대시보드에 접근하면, THEN 오늘/이번 주/이번 달 주문 건수와 총액이 표시되어야 한다
- **FR-002**: WHEN 대시보드가 로드되면, THEN 미발주(pending) 주문 건수와 목록 링크가 표시되어야 한다
- **FR-003**: WHEN 대시보드가 로드되면, THEN 채널별 주문 비율 차트가 표시되어야 한다
- **FR-004**: WHEN 미발주 주문이 3일 이상 누적되면, THEN 발주 알림 배너가 대시보드 상단에 표시되어야 한다
- **FR-005**: WHEN 셀러가 날짜 범위를 변경하면, THEN 통계가 해당 기간으로 업데이트되어야 한다

### Non-Functional Requirements

- **NFR-001**: 대시보드 초기 로딩 2초 이내
- **NFR-002**: 통계 데이터 실시간성 불필요 (30초 캐시 허용)

## Acceptance Criteria

- [ ] KPI 카드 (오늘 주문, 이번 주 주문, 이번 달 주문, 총 발주서)
- [ ] 미발주 주문 알림 배너
- [ ] 채널별 주문 분포 차트 (바 차트)
- [ ] 최근 주문 목록 (최근 10건)
- [ ] 날짜 범위 필터
- [ ] 단위 테스트: 통계 쿼리 85%+ 커버리지

## Technical Scope

### API Endpoints

```
GET /api/dashboard/stats
  Query: { startDate, endDate }
  Response: {
    todayOrders: number,
    weekOrders: number,
    monthOrders: number,
    pendingOrders: number,
    channelStats: { channel: string, count: number }[],
    recentOrders: Order[],
    totalPurchaseOrders: number
  }
```

### Files to Create

```
src/
├── app/(dashboard)/page.tsx        # 대시보드 홈
├── app/api/dashboard/
│   └── stats/route.ts
├── components/
│   ├── dashboard/
│   │   ├── StatsCard.tsx
│   │   ├── PendingOrderAlert.tsx
│   │   ├── ChannelChart.tsx
│   │   └── RecentOrdersTable.tsx
└── tests/unit/
    └── queries/dashboard.query.test.ts
```
