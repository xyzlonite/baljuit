'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import MonthlyStats from '@/components/settlements/MonthlyStats'
import MarginTable from '@/components/settlements/MarginTable'
import SupplierSettlement from '@/components/settlements/SupplierSettlement'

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

export default function SettlementsPage() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [settlementData, setSettlementData] = useState<MonthlySettlement | null>(null)
  const [exporting, setExporting] = useState(false)

  const handleDataLoaded = useCallback((data: MonthlySettlement) => {
    setSettlementData(data)
  }, [])

  async function handleExport() {
    setExporting(true)
    try {
      const res = await fetch(`/api/settlements/export?year=${year}&month=${month}`)
      if (!res.ok) throw new Error('내보내기 실패')

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `정산_${year}년_${month}월.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e instanceof Error ? e.message : '엑셀 내보내기에 실패했습니다')
    } finally {
      setExporting(false)
    }
  }

  const years = Array.from({ length: 3 }, (_, i) => now.getFullYear() - i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">정산</h1>
          <p className="mt-1 text-sm text-slate-500">월별 매입/매출 및 마진을 확인하세요.</p>
        </div>
        <Button
          onClick={handleExport}
          disabled={exporting}
          variant="outline"
        >
          {exporting ? '내보내는 중...' : '엑셀 내보내기'}
        </Button>
      </div>

      {/* 연/월 선택 */}
      <div className="mb-6 flex items-center gap-3">
        <select
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value, 10))}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}년
            </option>
          ))}
        </select>
        <select
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value, 10))}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {m}월
            </option>
          ))}
        </select>
      </div>

      {/* 요약 카드 */}
      <div className="mb-8">
        <MonthlyStats year={year} month={month} onDataLoaded={handleDataLoaded} />
      </div>

      {/* 상품별 마진 */}
      {settlementData && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">상품별 마진</h2>
          <MarginTable products={settlementData.byProduct} />
        </div>
      )}

      {/* 공급업체별 매입 */}
      {settlementData && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">공급업체별 매입</h2>
          <SupplierSettlement suppliers={settlementData.bySupplier} />
        </div>
      )}
    </div>
  )
}
