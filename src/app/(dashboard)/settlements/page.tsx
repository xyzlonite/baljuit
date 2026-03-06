'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import MonthlyStats from '@/components/settlements/MonthlyStats'
import MarginTable from '@/components/settlements/MarginTable'
import SupplierSettlement from '@/components/settlements/SupplierSettlement'
import { Download, BarChart2, Package, Truck } from 'lucide-react'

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

type TabKey = 'summary' | 'margin' | 'supplier'

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'summary', label: '월별 통계', icon: <BarChart2 className="h-4 w-4" /> },
  { key: 'margin', label: '상품별 마진', icon: <Package className="h-4 w-4" /> },
  { key: 'supplier', label: '공급업체별 정산', icon: <Truck className="h-4 w-4" /> },
]

export default function SettlementsPage() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [settlementData, setSettlementData] = useState<MonthlySettlement | null>(null)
  const [exporting, setExporting] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('summary')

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
          className="gap-2"
        >
          <Download className="h-4 w-4" />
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

      {/* 탭 네비게이션 */}
      <div className="mb-6 flex gap-1 border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* 탭 컨텐츠 */}
      {activeTab === 'summary' && (
        <MonthlyStats year={year} month={month} onDataLoaded={handleDataLoaded} />
      )}

      {activeTab === 'margin' && (
        <div>
          {settlementData ? (
            <MarginTable products={settlementData.byProduct} />
          ) : (
            <div className="text-center py-8 text-slate-400 text-sm">
              <p>먼저 &apos;월별 통계&apos; 탭을 방문하여 데이터를 로드해주세요.</p>
              <button
                onClick={() => setActiveTab('summary')}
                className="mt-2 text-blue-600 underline text-sm"
              >
                월별 통계로 이동
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'supplier' && (
        <div>
          {settlementData ? (
            <SupplierSettlement suppliers={settlementData.bySupplier} />
          ) : (
            <div className="text-center py-8 text-slate-400 text-sm">
              <p>먼저 &apos;월별 통계&apos; 탭을 방문하여 데이터를 로드해주세요.</p>
              <button
                onClick={() => setActiveTab('summary')}
                className="mt-2 text-blue-600 underline text-sm"
              >
                월별 통계로 이동
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
