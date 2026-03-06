'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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

// @MX:NOTE: 월별 정산 요약 카드 컴포넌트 - 연/월 선택기 + 4개 지표 카드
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
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="h-8 animate-pulse rounded bg-slate-200" />
            </CardContent>
          </Card>
        ))}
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
    { label: '총 매입', value: formatCurrency(data.totalPurchase), color: 'text-slate-700' },
    { label: '총 매출', value: formatCurrency(data.totalSales), color: 'text-blue-600' },
    {
      label: '순이익',
      value: formatCurrency(netProfit),
      color: netProfit >= 0 ? 'text-green-600' : 'text-red-600',
    },
    {
      label: '마진율',
      value: marginRate !== null ? `${marginRate}%` : 'N/A',
      color: 'text-purple-600',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">{card.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
