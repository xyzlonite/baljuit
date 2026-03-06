import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Credentials + JWT 전략에서는 어댑터 불필요 (JWT가 쿠키에 세션 저장)
  // DrizzleAdapter는 OAuth 또는 DB 세션 방식에서만 필요
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // 자격증명 기본 검증
        if (!credentials?.email || !credentials?.password) return null

        const result = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email as string))
          .limit(1)

        if (!result[0]) return null

        // @MX:TODO: bcrypt 비밀번호 해시 검증 추가 (SPEC-002+에서 구현 예정)
        // 현재는 개발/데모용으로 단순 이메일 확인만 수행

        return result[0]
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
      return session
    },
  },
})
