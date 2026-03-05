# SPEC-009: CS 메모 관리

## Metadata

- **ID**: SPEC-009
- **Title**: CS 메모 관리
- **Status**: planned
- **Complexity**: 소
- **Dependencies**: SPEC-004
- **Created**: 2026-03-05

## Overview

주문별 CS(Customer Service) 메모 작성, 태그 분류, 이력 관리 기능을 구현한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 주문 상세에서 CS 메모를 작성하면, THEN 메모가 해당 주문에 연결되어 저장되어야 한다
- **FR-002**: WHEN 셀러가 CS 메모에 태그를 추가하면, THEN 태그로 필터링이 가능해야 한다
- **FR-003**: WHEN 셀러가 CS 메모 목록을 조회하면, THEN 날짜/태그로 필터링된 결과가 표시되어야 한다
- **FR-004**: WHEN 셀러가 메모를 수정하면, THEN 수정 이력이 기록되어야 한다

### Non-Functional Requirements

- **NFR-001**: 태그는 사용자 정의 (free-form)

## Acceptance Criteria

- [ ] 주문 상세 내 CS 메모 섹션
- [ ] 메모 작성/수정/삭제
- [ ] 태그 추가 (입력 후 Enter)
- [ ] CS 메모 목록 페이지 (태그/날짜 필터)
- [ ] 단위 테스트 85%+ 커버리지

## Technical Scope

### DB Schema

```sql
cs_memos (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id),
  user_id uuid REFERENCES users(id),
  content TEXT NOT NULL,
  tags TEXT[],  -- PostgreSQL 배열
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### API Endpoints

```
GET    /api/orders/[id]/cs-memos      # 주문별 CS 메모 목록
POST   /api/orders/[id]/cs-memos      # CS 메모 등록
PUT    /api/cs-memos/[id]             # CS 메모 수정
DELETE /api/cs-memos/[id]             # CS 메모 삭제
GET    /api/cs-memos                  # 전체 CS 메모 목록 (필터)
```

### Files to Create

```
src/
├── app/(dashboard)/cs-memos/
│   └── page.tsx
├── app/api/
│   ├── orders/[id]/cs-memos/route.ts
│   └── cs-memos/[id]/route.ts
├── components/cs-memos/
│   ├── CsMemoForm.tsx
│   ├── CsMemoList.tsx
│   └── TagInput.tsx
├── lib/
│   ├── db/queries/cs-memos.ts
│   └── services/cs-memo.service.ts
└── tests/unit/
    └── services/cs-memo.service.test.ts
```
