interface ChannelStat {
  channel: string
  count: number
}

interface ChannelChartProps {
  data: ChannelStat[]
}

// 채널별 주문 분포 바 차트 (CSS 기반, 외부 라이브러리 불필요)
export function ChannelChart({ data }: ChannelChartProps) {
  const total = data.reduce((sum, s) => sum + s.count, 0)

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900">채널별 주문</h3>
        <p className="mt-4 text-sm text-gray-400">주문 데이터가 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900">채널별 주문</h3>
      <div className="mt-4 space-y-3">
        {data.map((stat) => {
          const percentage = total > 0 ? Math.round((stat.count / total) * 100) : 0
          return (
            <div key={stat.channel}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-700">{stat.channel}</span>
                <span className="text-gray-500">
                  {stat.count.toLocaleString()}건 ({percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-2 rounded-full bg-blue-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
