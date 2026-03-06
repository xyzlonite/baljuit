'use client'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

const CHANNEL_LABELS: Record<string, string> = {
  smartstore: '스마트스토어',
  coupang: '쿠팡',
  gmarket: 'G마켓',
  '11st': '11번가',
  auction: '옥션',
  inthemarket: '인더마켓',
  manual: '직접입력',
}

const COLORS = [
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#64748b',
]

interface ChannelStat {
  channel: string
  count: number
}

interface ChannelChartProps {
  data: ChannelStat[]
}

// 채널별 주문 현황 막대 차트 - recharts 기반
export function ChannelChart({ data }: ChannelChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border bg-white">
        <p className="text-sm text-slate-400">주문 데이터가 없습니다</p>
      </div>
    )
  }

  const chartData = data.map((s) => ({
    name: CHANNEL_LABELS[s.channel] ?? s.channel,
    건수: s.count,
    channel: s.channel,
  }))

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-slate-900">
        채널별 주문 현황
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
            formatter={(value: number | undefined) => [
              value != null ? `${value.toLocaleString()}건` : '-',
              '주문수',
            ]}
          />
          <Bar dataKey="건수" radius={[4, 4, 0, 0]}>
            {chartData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
