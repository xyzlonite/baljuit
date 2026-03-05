# SPEC-010: 알림 및 자동화

## Metadata

- **ID**: SPEC-010
- **Title**: 알림 및 자동화
- **Status**: planned
- **Complexity**: 중
- **Dependencies**: SPEC-006
- **Created**: 2026-03-05

## Overview

카카오 알림톡 발주 알림, 발주 마감 알림 자동화, 이메일 알림 설정 기능을 구현한다.

## Requirements (EARS Format)

### Functional Requirements

- **FR-001**: WHEN 발주서가 이메일로 발송되면, THEN 셀러에게 발송 완료 이메일 알림이 발송되어야 한다
- **FR-002**: WHEN 셀러가 발주 마감 알림을 설정하면, THEN 지정 시간에 미발주 주문 수를 포함한 알림이 발송되어야 한다
- **FR-003**: WHEN 셀러가 카카오 알림톡 채널을 연동하면, THEN 발주 알림이 카카오톡으로 발송되어야 한다
- **FR-004**: WHEN 셀러가 알림 설정 페이지에 접근하면, THEN 이메일/카카오 알림 ON/OFF와 발주 마감 시간을 설정할 수 있어야 한다

### Non-Functional Requirements

- **NFR-001**: 알림 발송 실패 시 재시도 (최대 3회)
- **NFR-002**: 카카오 알림톡은 베이직/프로 플랜만 사용 가능

## Acceptance Criteria

- [ ] 알림 설정 페이지 (이메일 알림 ON/OFF, 발주 마감 시간)
- [ ] 발주서 발송 완료 이메일 알림
- [ ] 발주 마감 알림 (Vercel Cron 활용)
- [ ] 카카오 알림톡 연동 (선택, 베이직+)
- [ ] 단위 테스트 85%+ 커버리지

## Technical Scope

### DB Schema

```sql
notification_settings (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  email_on_purchase_order_sent BOOLEAN DEFAULT true,
  daily_reminder_enabled BOOLEAN DEFAULT false,
  daily_reminder_time TIME,  -- e.g., '18:00'
  kakao_channel_id VARCHAR(100),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### API Endpoints

```
GET  /api/notifications/settings          # 알림 설정 조회
PUT  /api/notifications/settings          # 알림 설정 저장
POST /api/notifications/test              # 테스트 알림 발송
GET  /api/cron/daily-reminder             # Vercel Cron (내부 엔드포인트)
```

### Files to Create

```
src/
├── app/(dashboard)/settings/
│   └── notifications/page.tsx
├── app/api/
│   ├── notifications/
│   │   ├── settings/route.ts
│   │   └── test/route.ts
│   └── cron/
│       └── daily-reminder/route.ts       # Vercel Cron job
├── components/settings/
│   └── NotificationSettings.tsx
├── lib/
│   ├── services/notification.service.ts
│   └── email/templates/
│       ├── purchase-order-sent.tsx
│       └── daily-reminder.tsx
└── tests/unit/
    └── services/notification.service.test.ts
```

### Vercel Cron Configuration (vercel.json)

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-reminder",
      "schedule": "0 * * * *"
    }
  ]
}
```

## Implementation Notes

- Vercel Cron은 프로 플랜 이상 필요 (무료는 제한적)
- 대안: Vercel Edge Functions + 사용자 직접 트리거
- 카카오 알림톡: 비즈니스 채널 필요 (구현은 선택적)
