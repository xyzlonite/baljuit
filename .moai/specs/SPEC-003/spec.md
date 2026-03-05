# SPEC-003: 공급업체 관리 CRUD

## Metadata

- **ID**: SPEC-003
- **Title**: 공급업체 관리 CRUD
- **Status**: planned
- **Complexity**: 소
- **Dependencies**: SPEC-001
- **Created**: 2026-03-05

## Overview

공급업체 등록, 수정, 삭제, 목록 조회 기능을 구현한다. 공급업체 이메일 설정은 SPEC-006(발주서 발송)의 전제 조건이다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 공급업체명, 담당자명, 이메일, 연락처를 입력하면, THEN 공급업체가 등록되어야 한다
- **FR-002**: WHEN 셀러가 공급업체 목록에 접근하면, THEN 자신의 공급업체 목록이 표시되어야 한다
- **FR-003**: WHEN 셀러가 공급업체 정보를 수정하면, THEN 변경사항이 저장되어야 한다
- **FR-004**: WHEN 셀러가 공급업체 삭제를 시도하면, THEN 연결된 상품이 있으면 삭제 불가 경고가 표시되어야 한다
- **FR-005**: WHEN 셀러가 공급업체 이메일을 설정하면, THEN 발주서 발송 시 해당 이메일로 발송되어야 한다
- **FR-006**: WHEN 무료 플랜 셀러가 3개 초과 공급업체를 등록하려 하면, THEN 업그레이드 안내가 표시되어야 한다

### Non-Functional Requirements

- **NFR-001**: 이메일 형식 검증
- **NFR-002**: 공급업체명 중복 방지 (사용자별)

## Acceptance Criteria

- [ ] 공급업체 등록 폼 (이름, 담당자, 이메일, 연락처, 메모)
- [ ] 공급업체 목록 테이블
- [ ] 공급업체 수정
- [ ] 공급업체 삭제 (연결 상품 검증)
- [ ] 플랜 제한 검증 (무료: 3개)
- [ ] 단위 테스트 85%+ 커버리지

## Technical Scope

### DB Schema

```sql
suppliers (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(100),
  email VARCHAR(255),
  phone VARCHAR(50),
  memo TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, name)
)
```

### API Endpoints

```
GET    /api/suppliers              # 공급업체 목록
POST   /api/suppliers              # 공급업체 등록
GET    /api/suppliers/[id]         # 공급업체 상세
PUT    /api/suppliers/[id]         # 공급업체 수정
DELETE /api/suppliers/[id]         # 공급업체 삭제
```

### Files to Create

```
src/
├── app/(dashboard)/suppliers/
│   ├── page.tsx
│   └── [id]/page.tsx
├── app/api/suppliers/
│   ├── route.ts
│   └── [id]/route.ts
├── components/suppliers/
│   ├── SupplierTable.tsx
│   └── SupplierForm.tsx
├── lib/
│   ├── db/queries/suppliers.ts
│   ├── services/supplier.service.ts
│   └── validators/supplier.schema.ts
└── tests/unit/
    └── services/supplier.service.test.ts
```

## TDD Approach

### RED Phase

```typescript
describe('SupplierService', () => {
  it('유효한 데이터로 공급업체를 생성해야 한다', async () => {
    const result = await supplierService.create(mockUserId, validData)
    expect(result.name).toBe(validData.name)
  })

  it('연결된 상품이 있으면 삭제를 거부해야 한다', async () => {
    await expect(supplierService.delete(supplierWithProducts))
      .rejects.toThrow('Cannot delete supplier with linked products')
  })

  it('무료 플랜 3개 초과 시 오류를 반환해야 한다', async () => {
    await expect(supplierService.create(freePlanUser, newData))
      .rejects.toThrow('Plan limit exceeded')
  })
})
```
