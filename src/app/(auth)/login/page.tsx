'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      setIsLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen">
      {/* 왼쪽 패널 - 브랜딩 (모바일에서 숨김) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-600 to-indigo-800 p-12 text-white">
        <div>
          {/* 로고 */}
          <div className="text-4xl font-bold tracking-tight">발주잇</div>
          <div className="mt-1 text-indigo-200 text-sm font-medium">Baljuit</div>
        </div>

        <div className="space-y-8">
          {/* 태그라인 */}
          <div>
            <h1 className="text-3xl font-bold leading-tight">
              스마트한 발주 관리의 시작
            </h1>
            <p className="mt-3 text-indigo-200 text-base leading-relaxed">
              소상공인을 위한 발주·재고·정산 관리 플랫폼으로<br />
              업무 효율을 높이세요.
            </p>
          </div>

          {/* 기능 목록 */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500">
                <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-sm">주문 관리</div>
                <div className="text-indigo-200 text-sm">주문 현황을 한눈에 파악하고 빠르게 처리</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500">
                <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-sm">발주서 자동화</div>
                <div className="text-indigo-200 text-sm">반복 발주를 자동화하여 시간과 실수를 줄임</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500">
                <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-sm">정산 추적</div>
                <div className="text-indigo-200 text-sm">매출과 정산 내역을 정확하게 관리</div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-indigo-300 text-xs">
          © 2025 발주잇. All rights reserved.
        </div>
      </div>

      {/* 오른쪽 패널 - 로그인 폼 */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-white p-8">
        <div className="w-full max-w-sm">
          {/* 모바일용 로고 */}
          <div className="mb-8 lg:hidden text-center">
            <div className="text-3xl font-bold text-indigo-600">발주잇</div>
            <div className="mt-1 text-slate-400 text-xs">스마트한 발주 관리의 시작</div>
          </div>

          {/* 폼 헤더 */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              발주잇에 오신 것을 환영합니다
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              계정 정보를 입력하여 로그인하세요.
            </p>
          </div>

          {/* 로그인 폼 */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                이메일
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="example@company.com"
                required
                disabled={isLoading}
                className="h-10 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                비밀번호
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="비밀번호를 입력하세요"
                required
                disabled={isLoading}
                className="h-10 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md bg-red-50 border border-red-200 px-3 py-2.5"
              >
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  로그인 중...
                </span>
              ) : (
                '로그인'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
