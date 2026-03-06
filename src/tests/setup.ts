// 테스트 전역 설정 파일
// 환경변수가 없는 경우 테스트용 기본값 설정

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
}

if (!process.env.AUTH_SECRET) {
  process.env.AUTH_SECRET = 'test-auth-secret-for-unit-tests-minimum-32-chars'
}

if (!process.env.CREDENTIAL_ENCRYPTION_KEY) {
  process.env.CREDENTIAL_ENCRYPTION_KEY =
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
}
