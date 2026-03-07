import Link from 'next/link'
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react'
import type { OnboardingStatus } from '@/lib/db/queries/onboarding'

interface OnboardingChecklistProps {
  status: OnboardingStatus
}

const STEPS = [
  {
    key: 'hasSupplier' as const,
    title: '공급사 등록',
    description: '발주를 보낼 공급사를 먼저 등록하세요.',
    href: '/suppliers/new',
    cta: '공급사 추가',
  },
  {
    key: 'hasProduct' as const,
    title: '상품 등록',
    description: '관리할 상품을 등록하고 공급사를 연결하세요.',
    href: '/products/new',
    cta: '상품 추가',
  },
  {
    key: 'hasChannelMapping' as const,
    title: '채널 매핑',
    description: '마켓 상품과 내 상품을 연결하세요.',
    href: '/products',
    cta: '채널 매핑 설정',
  },
  {
    key: 'hasOrder' as const,
    title: '주문 임포트',
    description: '마켓에서 주문 엑셀을 다운로드하여 임포트하세요.',
    href: '/orders/import',
    cta: '주문 임포트',
  },
]

export function OnboardingChecklist({ status }: OnboardingChecklistProps) {
  // 모든 단계 완료 시 숨김
  if (status.completedSteps === status.totalSteps) return null

  const progressPercent = Math.round((status.completedSteps / status.totalSteps) * 100)

  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-blue-900">시작하기</h2>
          <p className="mt-0.5 text-sm text-blue-700">
            {status.completedSteps}/{status.totalSteps}단계 완료
          </p>
        </div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
          {progressPercent}%
        </span>
      </div>

      {/* 진행 바 */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-blue-200">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ul className="space-y-2.5">
        {STEPS.map((step) => {
          const done = status[step.key]
          return (
            <li key={step.key}>
              {done ? (
                <div className="flex items-center gap-2.5 text-sm text-blue-600 line-through opacity-60">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
                  <span>{step.title}</span>
                </div>
              ) : (
                <Link
                  href={step.href}
                  className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 text-sm shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                    <div>
                      <span className="font-medium text-slate-800">{step.title}</span>
                      <p className="text-xs text-slate-500">{step.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium text-blue-600">
                    {step.cta}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
