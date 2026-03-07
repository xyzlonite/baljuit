import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: number
  subtitle?: string
  icon?: LucideIcon
  trend?: number // 퍼센트, 양수=상승, 음수=하락
  variant?: 'default' | 'warning' | 'success'
  prefix?: string
  suffix?: string
}

// KPI 통계 카드 컴포넌트 - 아이콘, 트렌드 지시자, 컬러 variant 지원
export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  prefix,
  suffix,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-white p-6 shadow-sm transition-all hover:shadow-md',
        variant === 'warning' && 'border-amber-200 bg-amber-50',
        variant === 'success' && 'border-green-200 bg-green-50',
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p
            className={cn(
              'mt-2 text-3xl font-bold',
              variant === 'warning'
                ? 'text-amber-700'
                : variant === 'success'
                  ? 'text-green-700'
                  : 'text-slate-900',
            )}
          >
            {prefix}
            {value.toLocaleString('ko-KR')}
            {suffix}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              'rounded-lg p-2.5',
              variant === 'warning'
                ? 'bg-amber-100'
                : variant === 'success'
                  ? 'bg-green-100'
                  : 'bg-indigo-50',
            )}
          >
            <Icon
              className={cn(
                'h-5 w-5',
                variant === 'warning'
                  ? 'text-amber-600'
                  : variant === 'success'
                    ? 'text-green-600'
                    : 'text-indigo-600',
              )}
            />
          </div>
        )}
      </div>
      {trend !== undefined && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          {trend >= 0 ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={trend >= 0 ? 'text-green-600' : 'text-red-600'}>
            {Math.abs(trend)}% 전주 대비
          </span>
        </div>
      )}
    </div>
  )
}
