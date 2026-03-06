interface StatsCardProps {
  title: string
  value: number
  subtitle?: string
}

// KPI 통계 카드 컴포넌트
export function StatsCard({ title, value, subtitle }: StatsCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">
        {value.toLocaleString()}
      </p>
      {subtitle && (
        <p className="mt-1 text-sm text-gray-400">{subtitle}</p>
      )}
    </div>
  )
}
