# 발주잇 (Baljuit)

소규모 온라인 셀러를 위한 가벼운 발주 관리 도구입니다. 채널별 주문 파일을 올리면 공급업체별 발주서를 만들어 이메일로 보냅니다.

> 1~10명 규모, 월 100~1,000건 주문을 처리하는 셀러를 대상으로 한 MVP 입니다.

## 핵심 흐름

엑셀/CSV 주문 임포트 → 상품·공급업체 매핑 → 발주서 자동 집계 → 엑셀 출력·이메일 발송 → 정산 추적

## 기능

- **주문 관리** — 수동 등록, 채널별(스마트스토어·쿠팡 등) 엑셀/CSV 일괄 임포트와 미리보기, 상태 관리
- **상품/SKU 관리** — 상품 CRUD, 채널 상품명 → 내부 SKU 매핑, 공급업체 연결
- **공급업체 관리** — 업체 정보와 발주 이메일 설정
- **발주서 생성·발송** — 공급업체별 자동 집계, 엑셀 다운로드, 이메일 발송(Resend)
- **정산/매입 추적** — 월별 통계, 마진표, 공급업체별 정산, 내보내기
- **CS 메모** — 주문별 메모와 태그
- **알림** — 미발주 알림, 알림 설정
- **채널 연동** — 인더마켓 상품·리뷰 동기화(크론), 연동 로그
- **대시보드** — 주문 현황, 채널별 차트, 온보딩 체크리스트

## 기술 스택

- Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Radix UI
- Drizzle ORM · PostgreSQL (Neon serverless)
- Auth.js v5 (Credentials)
- Vitest · ESLint · GitHub Actions CI
- Vercel 배포(크론 포함)

## 시작하기

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run db:push
npm run dev
```

환경 변수는 `.env.example` 을 참고하세요. 자격증명은 AES-256-GCM 으로 암호화해 저장하며, 키는 `CREDENTIAL_ENCRYPTION_KEY` 로 넣습니다.

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드·실행 |
| `npm test` / `npm run test:coverage` | 단위 테스트 |
| `npm run db:generate` / `db:migrate` / `db:push` / `db:studio` | Drizzle 마이그레이션·스튜디오 |

## 구조

```
src/
  app/(auth)        로그인
  app/(dashboard)   주문·상품·공급업체·발주서·정산·CS·연동·설정 화면
  app/api           REST 라우트, 크론
  components        화면 부품
  lib/db            Drizzle 스키마·연결
  lib/parsers       채널별 주문 파일 파서
  lib/excel         발주서 엑셀 생성
  lib/email         이메일 템플릿·발송
  lib/integrations  인더마켓 연동
  lib/crypto        자격증명 암호화
  tests             단위 테스트
```

## 상태

MVP 단계입니다. 기능과 화면은 바뀔 수 있습니다.
