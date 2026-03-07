# SPEC-012: MVP E2E 안정화

**상태**: 구현 완료
**우선순위**: P0
**담당**: Stage 1

---

## 1. 배경 및 목적

신규 가입자가 엑셀 업로드 → 발주서 생성 → 이메일 발송까지 막힘 없이 완료할 수 있도록 MVP E2E 플로우를 안정화한다.

---

## 2. 요구사항 (EARS 형식)

### 2.1 DB 스키마 버그 수정

**WHEN** 사용자가 주문을 생성하거나 조회할 때
**THE SYSTEM SHALL** `orders.userId` 컬럼 타입을 `text`로 사용하여 Auth.js ID와 타입 불일치 없이 저장/조회할 수 있어야 한다.

**WHEN** 채널 통합(`channelIntegrations`) 또는 리뷰(`channelReviews`) 데이터를 처리할 때
**THE SYSTEM SHALL** `userId` 컬럼 타입을 `text`로 통일하여 타입 캐스팅 없이 쿼리할 수 있어야 한다.

### 2.2 온보딩 체크리스트

**WHEN** 신규 사용자가 대시보드에 접속하고 온보딩 단계가 미완료인 경우
**THE SYSTEM SHALL** 공급사 등록 → 상품 등록 → 채널 매핑 → 주문 임포트 순서의 체크리스트를 표시해야 한다.

**WHEN** 모든 온보딩 단계가 완료된 경우
**THE SYSTEM SHALL** 온보딩 체크리스트를 숨겨야 한다.

### 2.3 빈 상태(Empty State) UI

**WHEN** 주문 목록 페이지에서 주문이 0건이고 필터가 적용되지 않은 경우
**THE SYSTEM SHALL** "엑셀 임포트"와 "수동 등록" 버튼이 포함된 안내 UI를 표시해야 한다.

**WHEN** 주문 목록 페이지에서 필터 결과가 0건인 경우
**THE SYSTEM SHALL** "검색 결과가 없습니다" 메시지와 함께 필터 재설정을 안내해야 한다.

---

## 3. 수용 기준

- [x] `orders.userId`가 `text` 타입으로 변경되어 `as unknown as` 타입 캐스팅 제거됨
- [x] `channelReviews.userId`, `channelIntegrations.userId`도 `text` 타입으로 통일됨
- [x] 온보딩 체크리스트가 대시보드 상단에 표시됨 (4단계: 공급사/상품/채널매핑/주문)
- [x] 모든 단계 완료 시 체크리스트가 자동으로 숨겨짐
- [x] 주문 0건 시 Empty State UI에 임포트/등록 버튼 표시됨
- [x] 필터 적용 후 결과 없음 시 다른 메시지 표시됨

---

## 4. 기술 구현

### 변경 파일 목록

| 파일 | 변경 내용 |
|------|-----------|
| `src/lib/db/schema.ts` | `orders.userId`, `channelReviews.userId`, `channelIntegrations.userId` → `text` |
| `src/lib/db/queries/orders.ts` | `as unknown as` 타입 캐스팅 제거 |
| `src/lib/db/queries/onboarding.ts` | 신규: 온보딩 상태 조회 쿼리 |
| `src/components/dashboard/OnboardingChecklist.tsx` | 신규: 온보딩 체크리스트 컴포넌트 |
| `src/components/ui/empty-state.tsx` | 신규: 공통 Empty State 컴포넌트 |
| `src/components/orders/OrderTable.tsx` | Empty State 개선, isFiltered prop 추가 |
| `src/app/(dashboard)/page.tsx` | 온보딩 체크리스트 추가 |
| `src/app/(dashboard)/orders/page.tsx` | isFiltered 전달 |

### DB 마이그레이션 노트

스키마 변경 후 `pnpm db:push` 또는 `pnpm db:migrate` 실행 필요.
기존 데이터는 Auth.js가 text ID를 사용하므로 호환성 문제 없음.
