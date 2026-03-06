'use client'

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

// @MX:NOTE: 공급업체별 매입 정산 테이블
export default function SupplierSettlement({ suppliers }: SupplierSettlementProps) {
  if (suppliers.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
        이번 달 매입 데이터가 없습니다.
      </div>
    )
  }

  const total = suppliers.reduce((sum, s) => sum + s.amount, 0)

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">공급업체</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-slate-500">이번달 매입액</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {suppliers.map((supplier, index) => (
            <tr key={`${supplier.supplierName}-${index}`} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-sm text-slate-900">{supplier.supplierName}</td>
              <td className="px-4 py-3 text-right text-sm font-medium text-slate-900">
                {formatCurrency(supplier.amount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50">
          <tr>
            <td className="px-4 py-3 text-sm font-semibold text-slate-700">합계</td>
            <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">
              {formatCurrency(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
