# SPEC-005: 엑셀/CSV 주문 임포트

## Metadata

- **ID**: SPEC-005
- **Title**: 엑셀/CSV 주문 임포트
- **Status**: planned
- **Complexity**: 대
- **Dependencies**: SPEC-002, SPEC-003, SPEC-004
- **Created**: 2026-03-05

## Overview

채널별(스마트스토어, 쿠팡, 11번가, 지마켓 등) 엑셀/CSV 주문 파일을 업로드하면 파싱하여 미리보기를 제공하고 일괄 등록한다. 채널별 컬럼 형식이 다르므로 파서를 분리 구현한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 셀러가 채널을 선택하고 엑셀/CSV 파일을 업로드하면, THEN 파싱된 주문 목록이 미리보기로 표시되어야 한다
- **FR-002**: WHEN 미리보기에서 상품 매핑이 실패한 행이 있으면, THEN 해당 행이 빨간색으로 표시되고 수동 매핑 옵션이 제공되어야 한다
- **FR-003**: WHEN 셀러가 임포트를 확인하면, THEN 파싱된 주문이 일괄 등록되어야 한다
- **FR-004**: WHEN 동일한 채널 주문번호가 이미 존재하면, THEN 해당 행은 건너뛰고 중복 건수가 보고되어야 한다
- **FR-005**: WHEN 파일 형식이 지원되지 않는 채널이면, THEN 지원 채널 목록과 함께 오류 메시지가 표시되어야 한다
- **FR-006**: WHEN 파일 파싱 중 오류가 발생하면, THEN 오류 행 정보와 함께 부분 성공 결과가 표시되어야 한다

### Supported Channels

- 스마트스토어 (Naver Smart Store)
- 쿠팡 (Coupang)
- 11번가
- 지마켓 (Gmarket)
- 옥션 (Auction)
- **인더마켓 온누리몰** (inthemarket) - SPEC-011 엑셀 내보내기 지원 여부 확인 후 추가

### Non-Functional Requirements

- **NFR-001**: 최대 파일 크기 10MB
- **NFR-002**: 1,000행 파싱 시 5초 이내
- **NFR-003**: 서버 사이드 파싱 (보안)

## Acceptance Criteria

- [ ] 파일 업로드 UI (drag-and-drop 지원)
- [ ] 채널 선택 드롭다운 (스마트스토어, 쿠팡, 11번가, 지마켓, 옥션)
- [ ] 파싱 결과 미리보기 테이블
- [ ] 매핑 실패 행 표시 및 수동 매핑
- [ ] 중복 주문 감지 및 건너뛰기
- [ ] 일괄 임포트 결과 요약 (성공, 실패, 중복 건수)
- [ ] 채널별 파서 단위 테스트 (각 파서 100% 커버리지)

## Technical Scope

### Channel Parser Interface

```typescript
interface OrderParser {
  channel: string
  parse(file: Buffer, fileType: 'xlsx' | 'csv'): ParsedOrder[]
}

interface ParsedOrder {
  channelOrderId: string
  buyerName: string
  buyerPhone: string
  buyerAddress: string
  items: ParsedOrderItem[]
  orderedAt: Date
  raw: Record<string, unknown>  // 원본 데이터 보존
}
```

### Files to Create

```
src/
├── app/(dashboard)/orders/import/
│   └── page.tsx                  # 임포트 UI
├── app/api/orders/import/
│   └── route.ts                  # 파일 업로드 + 파싱 API
├── components/orders/
│   ├── ImportForm.tsx             # 파일 업로드 폼
│   ├── ImportPreview.tsx          # 미리보기 테이블
│   └── MappingDialog.tsx          # 수동 매핑 다이얼로그
├── lib/parsers/
│   ├── types.ts                   # Parser 인터페이스
│   ├── smartstore.parser.ts
│   ├── coupang.parser.ts
│   ├── elevenst.parser.ts         # 11번가
│   ├── gmarket.parser.ts
│   └── index.ts                   # 파서 레지스트리
└── tests/unit/parsers/
    ├── smartstore.parser.test.ts
    ├── coupang.parser.test.ts
    └── fixtures/                  # 채널별 샘플 엑셀 파일
        ├── smartstore-sample.xlsx
        └── coupang-sample.xlsx
```

### API Design

```
POST /api/orders/import
  Body: FormData (file, channel)
  Response: {
    preview: ParsedOrder[],
    errors: { row: number, message: string }[],
    total: number
  }

POST /api/orders/import/confirm
  Body: { orders: ParsedOrder[], skipDuplicates: boolean }
  Response: {
    created: number,
    skipped: number,
    failed: { row: number, error: string }[]
  }
```

## TDD Approach

### RED Phase - 스마트스토어 파서

```typescript
// tests/unit/parsers/smartstore.parser.test.ts
describe('SmartstoreParser', () => {
  it('스마트스토어 엑셀 파일을 파싱해야 한다', () => {
    const buffer = readFileSync('fixtures/smartstore-sample.xlsx')
    const orders = parser.parse(buffer, 'xlsx')
    expect(orders).toHaveLength(5)
    expect(orders[0].channelOrderId).toBeDefined()
    expect(orders[0].items).toHaveLength(1)
  })

  it('잘못된 형식의 파일은 오류를 반환해야 한다', () => {
    expect(() => parser.parse(invalidBuffer, 'xlsx'))
      .toThrow('Invalid file format')
  })

  it('빈 파일은 빈 배열을 반환해야 한다', () => {
    const orders = parser.parse(emptyBuffer, 'xlsx')
    expect(orders).toHaveLength(0)
  })
})
```
