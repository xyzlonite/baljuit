import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
  secondaryLabel?: string
  secondaryHref?: string
}

// 데이터 없을 때 표시하는 빈 상태 컴포넌트
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  secondaryLabel,
  secondaryHref,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <Icon className="h-7 w-7 text-slate-400" />
      </div>
      <h3 className="mb-1.5 text-sm font-semibold text-slate-800">{title}</h3>
      <p className="mb-6 max-w-xs text-sm text-slate-500">{description}</p>
      <div className="flex items-center gap-3">
        {actionLabel && actionHref && (
          <Link href={actionHref}>
            <Button size="sm">{actionLabel}</Button>
          </Link>
        )}
        {secondaryLabel && secondaryHref && (
          <Link href={secondaryHref}>
            <Button size="sm" variant="outline">
              {secondaryLabel}
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
