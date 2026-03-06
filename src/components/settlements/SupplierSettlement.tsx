'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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

interface Supplier {
  supplierName: string
  amount: number
}

interface SupplierSettlementProps {
  suppliers: Supplier[]
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

function formatShortCurrency(amount: number): string {
  if (amount >= 100000000) return `${(amount / 100000000).toFixed(1)}억`
  if (amount >= 10000) return `${(amount / 10000).toFixed(0)}만`
  return amount.toLocaleString('ko-KR')
}

// recharts 색상 팔레트
const COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e']

// @MX:NOTE: 공급업체별 매입 정산 - recharts BarChart + 비율 Progress Bar
export default function SupplierSettlement({ suppliers }: SupplierSettlementProps) {
  if (suppliers.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
        이번 달 매입 데이터가 없습니다.
      </div>
    )
  }

  const total = suppliers.reduce((sum, s) => sum + s.amount, 0)
  const maxAmount = Math.max(...suppliers.map((s) => s.amount), 1)

  // 정렬: 금액 내림차순
  const sorted = [...suppliers].sort((a, b) => b.amount - a.amount)

  // BarChart용 데이터 (상위 10개)
  const chartData = sorted.slice(0, 10).map((s) => ({
    name: s.supplierName.length > 8 ? s.supplierName.slice(0, 8) + '…' : s.supplierName,
    fullName: s.supplierName,
    금액: s.amount,
  }))

  return (
    <div className="space-y-6">
      {/* BarChart */}
      {sorted.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-700">
              공급업체별 매입 비교
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  tickFormatter={formatShortCurrency}
                  tick={{ fontSize: 11 }}
                  width={60}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  width={80}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null
                    const entry = payload[0]
                    const fullName = (entry?.payload as { fullName?: string })?.fullName ?? '매입액'
                    const value = typeof entry?.value === 'number' ? entry.value : 0
                    return (
                      <div className="rounded border border-slate-200 bg-white p-2 text-xs shadow-sm">
                        <p className="font-medium">{fullName}</p>
                        <p className="text-slate-600">{formatCurrency(value)}</p>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="금액" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* 상세 테이블 */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>공급업체</TableHead>
              <TableHead className="text-right">이번달 매입액</TableHead>
              <TableHead className="min-w-[120px]">비율</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((supplier, index) => {
              const ratio = total > 0 ? (supplier.amount / total) * 100 : 0
              return (
                <TableRow key={`${supplier.supplierName}-${index}`}>
                  <TableCell className="font-medium text-slate-900">
                    {supplier.supplierName}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
                    {formatCurrency(supplier.amount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-400 transition-all"
                          style={{
                            width: `${(supplier.amount / maxAmount) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 w-10 text-right">
                        {ratio.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="font-semibold text-slate-700">합계</TableCell>
              <TableCell className="text-right font-semibold text-slate-900">
                {formatCurrency(total)}
              </TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  )
}
