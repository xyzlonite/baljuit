'use client'

import { CheckCircle2, AlertCircle, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ParseResult, ImportResult } from '@/lib/parsers'

interface ImportPreviewProps {
  result: ParseResult
  channel: string
  onConfirm: () => void
  importResult?: ImportResult | null
  isLoading?: boolean
}

export function ImportPreview({
  result,
  channel,
  onConfirm,
  importResult,
  isLoading,
}: ImportPreviewProps) {
  const { orders, errors } = result

  // 임포트 완료 상태
  if (importResult) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">임포트 완료</h3>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col items-center rounded-lg border border-green-200 bg-green-50 p-4 text-center">
            <CheckCircle2 className="mb-2 h-6 w-6 text-green-600" />
            <p className="text-2xl font-bold text-green-700">{importResult.created}</p>
            <p className="mt-0.5 text-sm text-green-600">생성됨</p>
          </div>
          <div className="flex flex-col items-center rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
            <SkipForward className="mb-2 h-6 w-6 text-amber-600" />
            <p className="text-2xl font-bold text-amber-700">{importResult.skipped}</p>
            <p className="mt-0.5 text-sm text-amber-600">중복 건너뜀</p>
          </div>
          <div className="flex flex-col items-center rounded-lg border border-red-200 bg-red-50 p-4 text-center">
            <AlertCircle className="mb-2 h-6 w-6 text-red-600" />
            <p className="text-2xl font-bold text-red-700">{importResult.failed.length}</p>
            <p className="mt-0.5 text-sm text-red-600">실패</p>
          </div>
        </div>

        {importResult.failed.length > 0 && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
            <h4 className="mb-2 text-sm font-semibold text-red-700">실패한 행:</h4>
            <ul className="space-y-1">
              {importResult.failed.map((f, idx) => (
                <li key={idx} className="text-sm text-red-600">
                  <span className="font-medium">행 {f.row}:</span> {f.error}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  // 미리보기 상태
  return (
    <div className="space-y-4">
      {/* 요약 배너 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-slate-900">
            미리보기
          </h3>
          <div className="flex items-center gap-2">
            {orders.length > 0 && (
              <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                성공 {orders.length}건
              </span>
            )}
            {errors.length > 0 && (
              <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                오류 {errors.length}건
              </span>
            )}
            <span className="text-xs text-slate-400">채널: {channel}</span>
          </div>
        </div>
        <Button
          onClick={onConfirm}
          disabled={isLoading || orders.length === 0}
          variant="default"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              임포트 중...
            </span>
          ) : (
            `임포트 확인 (${orders.length}건)`
          )}
        </Button>
      </div>

      {/* 오류 행 목록 */}
      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
          <h4 className="mb-1.5 text-sm font-semibold text-red-700">파싱 오류:</h4>
          <ul className="space-y-1">
            {errors.map((err, idx) => (
              <li key={idx} className="text-sm text-red-600">
                <span className="font-medium">행 {err.row}:</span> {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 주문 목록 테이블 */}
      {orders.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="font-semibold text-slate-600">주문번호</TableHead>
                <TableHead className="font-semibold text-slate-600">구매자</TableHead>
                <TableHead className="font-semibold text-slate-600">연락처</TableHead>
                <TableHead className="font-semibold text-slate-600">상품명</TableHead>
                <TableHead className="text-right font-semibold text-slate-600">수량</TableHead>
                <TableHead className="text-right font-semibold text-slate-600">금액</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, idx) => (
                <TableRow
                  key={idx}
                  className="hover:bg-slate-50"
                >
                  <TableCell className="font-mono text-xs text-slate-600">
                    {order.channelOrderId}
                  </TableCell>
                  <TableCell className="font-medium text-slate-800">
                    {order.buyerName}
                  </TableCell>
                  <TableCell className="text-slate-600">{order.buyerPhone}</TableCell>
                  <TableCell className="max-w-48 truncate text-slate-600">
                    {order.items.map((item, iIdx) => (
                      <span key={iIdx}>
                        {item.productName}
                        {iIdx < order.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </TableCell>
                  <TableCell className="text-right text-slate-600">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-800">
                    {order.items
                      .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
                      .toLocaleString()}
                    원
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {orders.length === 0 && errors.length === 0 && (
        <div className="flex h-32 items-center justify-center text-slate-400">
          <p className="text-sm">주문 데이터가 없습니다</p>
        </div>
      )}
    </div>
  )
}
