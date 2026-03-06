'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { PurchaseOrderWithRelations } from '@/lib/db/queries/purchase-orders'

interface PurchaseOrderPreviewProps {
  purchaseOrder: PurchaseOrderWithRelations
}

export function PurchaseOrderPreview({ purchaseOrder }: PurchaseOrderPreviewProps) {
  const router = useRouter()
  const [items, setItems] = useState(purchaseOrder.items)
  const [isSending, setIsSending] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleQuantityChange = (itemId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity } : item,
      ),
    )
  }

  const handleRemoveItem = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId))
  }

  const totalAmount = items.reduce((sum, item) => {
    const price = item.unitPrice ? parseFloat(item.unitPrice) : 0
    return sum + item.quantity * price
  }, 0)

  const handleSave = async () => {
    setError(null)
    setIsSaving(true)
    try {
      const res = await fetch(`/api/purchase-orders/${purchaseOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            unitPrice: item.unitPrice ? parseFloat(item.unitPrice) : undefined,
          })),
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? '저장에 실패했습니다.')
      }
      setSuccess('저장되었습니다.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSendEmail = async () => {
    setError(null)
    setIsSending(true)
    try {
      const res = await fetch(`/api/purchase-orders/${purchaseOrder.id}/send`, {
        method: 'POST',
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? '이메일 발송에 실패했습니다.')
      }
      setSuccess('이메일이 발송되었습니다.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setIsSending(false)
    }
  }

  const handleDownloadExcel = () => {
    window.open(`/api/purchase-orders/${purchaseOrder.id}/excel`, '_blank')
  }

  return (
    <div className="space-y-4">
      {/* 공급업체 정보 */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-medium text-slate-900 mb-2">공급업체 정보</h2>
        <div className="text-sm text-slate-600">
          <p>이름: {purchaseOrder.supplier?.name ?? '미지정'}</p>
          <p>이메일: {purchaseOrder.supplier?.email ?? '미설정'}</p>
        </div>
      </div>

      {/* 상품 목록 */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-slate-600">상품명</th>
              <th className="px-4 py-3 text-right font-medium text-slate-600">단가</th>
              <th className="px-4 py-3 text-right font-medium text-slate-600">수량</th>
              <th className="px-4 py-3 text-right font-medium text-slate-600">소계</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const unitPrice = item.unitPrice ? parseFloat(item.unitPrice) : 0
              const subtotal = item.quantity * unitPrice
              return (
                <tr key={item.id}>
                  <td className="px-4 py-3 text-slate-700">{item.productName}</td>
                  <td className="px-4 py-3 text-right text-slate-700">
                    {unitPrice ? `${unitPrice.toLocaleString()}원` : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(item.id, parseInt(e.target.value) || 1)
                      }
                      className="w-20 rounded border border-slate-300 px-2 py-1 text-right text-sm"
                    />
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">
                    {subtotal ? `${subtotal.toLocaleString()}원` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-500 hover:text-red-700 text-xs"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className="bg-slate-50">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-right font-medium text-slate-700">
                합계
              </td>
              <td className="px-4 py-3 text-right font-medium text-slate-900">
                {totalAmount.toLocaleString()}원
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* 오류/성공 메시지 */}
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* 액션 버튼 */}
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {isSaving ? '저장 중...' : '저장'}
        </button>
        <button
          onClick={handleSendEmail}
          disabled={isSending || purchaseOrder.status === 'sent'}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {isSending ? '발송 중...' : purchaseOrder.status === 'sent' ? '발송 완료' : '이메일 발송'}
        </button>
        <button
          onClick={handleDownloadExcel}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Excel 다운로드
        </button>
      </div>
    </div>
  )
}
