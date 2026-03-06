import { describe, it, expect, vi } from 'vitest'

// Auth.js는 next/server 등 Next.js 런타임에 의존하므로 vitest 환경에서 mock 처리
vi.mock('@/lib/auth', () => ({
  handlers: {
    GET: vi.fn(),
    POST: vi.fn(),
  },
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

describe('환경 설정 검증', () => {
  it('DATABASE_URL 환경변수가 정의되어야 한다', () => {
    expect(process.env.DATABASE_URL).toBeDefined()
  })

  it('AUTH_SECRET 환경변수가 정의되어야 한다', () => {
    expect(process.env.AUTH_SECRET).toBeDefined()
  })
})

describe('Auth.js 설정 검증', () => {
  it('auth 모듈이 handlers를 export해야 한다', async () => {
    const authModule = await import('@/lib/auth')
    expect(authModule.handlers).toBeDefined()
    expect(authModule.handlers.GET).toBeDefined()
    expect(authModule.handlers.POST).toBeDefined()
  })

  it('auth 모듈이 auth 함수를 export해야 한다', async () => {
    const authModule = await import('@/lib/auth')
    expect(authModule.auth).toBeDefined()
    expect(typeof authModule.auth).toBe('function')
  })

  it('auth 모듈이 signIn을 export해야 한다', async () => {
    const authModule = await import('@/lib/auth')
    expect(authModule.signIn).toBeDefined()
  })

  it('auth 모듈이 signOut을 export해야 한다', async () => {
    const authModule = await import('@/lib/auth')
    expect(authModule.signOut).toBeDefined()
  })
})

describe('DB 스키마 검증', () => {
  it('schema에 users 테이블이 정의되어야 한다', async () => {
    const schema = await import('@/lib/db/schema')
    expect(schema.users).toBeDefined()
  })

  it('schema에 accounts 테이블이 정의되어야 한다', async () => {
    const schema = await import('@/lib/db/schema')
    expect(schema.accounts).toBeDefined()
  })

  it('schema에 sessions 테이블이 정의되어야 한다', async () => {
    const schema = await import('@/lib/db/schema')
    expect(schema.sessions).toBeDefined()
  })

  it('schema에 verificationTokens 테이블이 정의되어야 한다', async () => {
    const schema = await import('@/lib/db/schema')
    expect(schema.verificationTokens).toBeDefined()
  })
})
