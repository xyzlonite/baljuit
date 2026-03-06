'use client'

import { Button } from '@/components/ui/button'
import type { ParseResult, ImportResult } from '@/lib/parsers'

interface ImportPreviewProps {
  result: ParseResult
  channel: string
  onConfirm: () => void
  importResult?: ImportResult | null
  isLoading?: boolean
}

export function ImportPreview({ result, channel, onConfirm, importResult, isLoading }: ImportPreviewProps) {
  const { orders, errors } = result

  if (importResult) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">임포트 완료</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-700">{importResult.created}</p>
            <p className="text-sm text-green-600">생성됨</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-yellow-700">{importResult.skipped}</p>
            <p className="text-sm text-yellow-600">중복 건너뜀</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-red-700">{importResult.failed.length}</p>
            <p className="text-sm text-red-600">실패</p>
          </div>
        </div>
        {importResult.failed.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-red-700 mb-2">실패한 행:</h4>
            <ul className="space-y-1">
              {importResult.failed.map((f, idx) => (
                <li key={idx} className="text-sm text-red-600">
                  행 {f.row}: {f.error}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* 파싱 결과 요약 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          미리보기 ({orders.length}건)
          {errors.length > 0 && (
            <span className="ml-2 text-sm text-red-600">오류 {errors.length}건</span>
          )}
        </h3>
        <Button
          onClick={onConfirm}
          disabled={isLoading || orders.length === 0}
          variant="default"
        >
          {isLoading ? '임포트 중...' : `임포트 확인 (${orders.length}건)`}
        </Button>
      </div>

      {/* 오류 행 */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <h4 className="text-sm font-medium text-red-700 mb-1">파싱 오류:</h4>
          <ul className="space-y-1">
            {errors.map((err, idx) => (
              <li key={idx} className="text-sm text-red-600">
                행 {err.row}: {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 주문 목록 테이블 */}
      {orders.length > 0 && (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">주문번호</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">구매자</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">연락처</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">상품명</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600">수량</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600">금액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-mono text-xs">{order.channelOrderId}</td>
                  <td className="px-4 py-2">{order.buyerName}</td>
                  <td className="px-4 py-2">{order.buyerPhone}</td>
                  <td className="px-4 py-2">
                    {order.items.map((item, iIdx) => (
                      <span key={iIdx}>
                        {item.productName}
                        {iIdx < order.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toLocaleString()}원
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {orders.length === 0 && errors.length === 0 && (
        <p className="text-center text-gray-500 py-8">주문 데이터가 없습니다</p>
      )}

      {/* 채널 정보 */}
      <p className="text-xs text-gray-400">채널: {channel}</p>
    </div>
  )
}
