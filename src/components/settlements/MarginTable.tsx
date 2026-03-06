'use client'

interface Product {
  productName: string
  sku: string
  revenue: number
  cost: number
  margin: number
  marginRate: number | null
}

interface MarginTableProps {
  products: Product[]
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

// @MX:NOTE: 상품별 마진 테이블 - 판매가/공급가/마진/마진율 표시
export default function MarginTable({ products }: MarginTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
        이번 달 판매 데이터가 없습니다.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">상품명</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">SKU</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-slate-500">판매가</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-slate-500">공급가</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-slate-500">마진(원)</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-slate-500">마진율(%)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {products.map((product, index) => (
            <tr key={`${product.sku}-${index}`} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-sm text-slate-900">{product.productName}</td>
              <td className="px-4 py-3 text-sm text-slate-500">{product.sku}</td>
              <td className="px-4 py-3 text-right text-sm text-slate-900">
                {formatCurrency(product.revenue)}
              </td>
              <td className="px-4 py-3 text-right text-sm text-slate-900">
                {formatCurrency(product.cost)}
              </td>
              <td
                className={`px-4 py-3 text-right text-sm font-medium ${
                  product.margin >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {formatCurrency(product.margin)}
              </td>
              <td className="px-4 py-3 text-right text-sm text-slate-700">
                {product.marginRate !== null ? `${product.marginRate.toFixed(1)}%` : 'N/A'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
