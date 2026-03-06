'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'

interface MonthlySettlement {
  totalPurchase: number
  totalSales: number
  bySupplier: { supplierName: string; amount: number }[]
  byProduct: {
    productName: string
    sku: string
    revenue: number
    cost: number
    margin: number
    marginRate: number | null
  }[]
}

interface MonthlyStatsProps {
  year: number
  month: number
  onDataLoaded?: (data: MonthlySettlement) => void
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

function formatShortCurrency(amount: number): string {
  if (Math.abs(amount) >= 100000000) {
    return `${(amount / 100000000).toFixed(1)}억`
  }
  if (Math.abs(amount) >= 10000) {
    return `${(amount / 10000).toFixed(0)}만`
  }
  return amount.toLocaleString('ko-KR')
}

// @MX:NOTE: 월별 정산 요약 카드 + BarChart 컴포넌트 - recharts 사용으로 'use client' 필수
export default function MonthlyStats({ year, month, onDataLoaded }: MonthlyStatsProps) {
  const [data, setData] = useState<MonthlySettlement | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/settlements/monthly?year=${year}&month=${month}`)
        if (!res.ok) throw new Error('정산 데이터 조회 실패')
        const json: MonthlySettlement = await res.json()
        setData(json)
        onDataLoaded?.(json)
      } catch (e) {
        setError(e instanceof Error ? e.message : '오류가 발생했습니다')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [year, month, onDataLoaded])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-4 animate-pulse rounded bg-slate-200 mb-2 w-16" />
                <div className="h-8 animate-pulse rounded bg-slate-200" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
      </div>
    )
  }

  if (error) {
    return <div className="text-sm text-red-500">{error}</div>
  }

  if (!data) return null

  const netProfit = data.totalSales - data.totalPurchase
  const marginRate =
    data.totalSales > 0
      ? ((netProfit / data.totalSales) * 100).toFixed(1)
      : null

  const cards = [
    {
      label: '총 매입',
      value: formatCurrency(data.totalPurchase),
      color: 'text-slate-700',
      icon: null,
    },
    {
      label: '총 매출',
      value: formatCurrency(data.totalSales),
      color: 'text-blue-600',
      icon: null,
    },
    {
      label: '순이익',
      value: formatCurrency(netProfit),
      color: netProfit > 0 ? 'text-green-600' : netProfit < 0 ? 'text-red-600' : 'text-slate-600',
      icon:
        netProfit > 0 ? (
          <TrendingUp className="h-4 w-4 text-green-500" />
        ) : netProfit < 0 ? (
          <TrendingDown className="h-4 w-4 text-red-500" />
        ) : (
          <Minus className="h-4 w-4 text-slate-400" />
        ),
    },
    {
      label: '마진율',
      value: marginRate !== null ? `${marginRate}%` : 'N/A',
      color: 'text-purple-600',
      icon: null,
    },
  ]

  // BarChart용 데이터
  const chartData = [
    {
      name: `${year}년 ${month}월`,
      매입: data.totalPurchase,
      매출: data.totalSales,
      순이익: netProfit,
    },
  ]

  return (
    <div className="space-y-6">
      {/* 요약 카드 */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {card.label}
                </CardTitle>
                {card.icon}
              </div>
            </CardHeader>
            <CardContent>
              <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* BarChart - 매입/매출/순이익 비교 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-slate-700">
            {year}년 {month}월 매입/매출 현황
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis
                tickFormatter={formatShortCurrency}
                tick={{ fontSize: 12 }}
                width={60}
              />
              <Tooltip
                formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
                contentStyle={{ fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="매입" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="매출" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar
                dataKey="순이익"
                fill={netProfit >= 0 ? '#22c55e' : '#ef4444'}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
