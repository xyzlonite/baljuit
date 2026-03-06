'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { PurchaseOrderWithRelations } from '@/lib/db/queries/purchase-orders'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle, Download, Mail, Save, Trash2 } from 'lucide-react'

interface PurchaseOrderPreviewProps {
  purchaseOrder: PurchaseOrderWithRelations
}

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'warning' | 'outline' | 'success' }> = {
  draft: { label: '초안', variant: 'warning' },
  sent: { label: '발송 완료', variant: 'default' },
  confirmed: { label: '확인 완료', variant: 'success' },
}

// @MX:NOTE: 발주서 미리보기 - 수량 인라인 편집, 이메일 발송 Dialog, 엑셀 다운로드
export function PurchaseOrderPreview({ purchaseOrder }: PurchaseOrderPreviewProps) {
  const router = useRouter()
  const [items, setItems] = useState(purchaseOrder.items)
  const [isSending, setIsSending] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [emailDialogOpen, setEmailDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleQuantityChange = (itemId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: Math.max(1, quantity) } : item,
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
    setSuccess(null)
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
    setSuccess(null)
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
      setEmailDialogOpen(false)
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

  const statusInfo = STATUS_MAP[purchaseOrder.status] ?? { label: purchaseOrder.status, variant: 'outline' as const }

  return (
    <div className="space-y-6">
      {/* 공급업체 정보 헤더 */}
      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="font-semibold text-slate-900">
              {purchaseOrder.supplier?.name ?? '공급업체 미지정'}
            </h2>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </div>
          <p className="text-sm text-slate-500">
            {purchaseOrder.supplier?.email ?? '이메일 미설정'}
          </p>
          {purchaseOrder.sentAt && (
            <p className="text-xs text-slate-400 mt-1">
              발송일: {purchaseOrder.sentAt.toLocaleDateString('ko-KR')}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">생성일</p>
          <p className="text-sm text-slate-600">
            {purchaseOrder.createdAt.toLocaleDateString('ko-KR')}
          </p>
        </div>
      </div>

      {/* 상품 목록 테이블 */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>상품명</TableHead>
              <TableHead className="text-right">단가</TableHead>
              <TableHead className="text-right w-28">수량</TableHead>
              <TableHead className="text-right">소계</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-400 py-8">
                  상품이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const unitPrice = item.unitPrice ? parseFloat(item.unitPrice) : 0
                const subtotal = item.quantity * unitPrice
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.productName}</TableCell>
                    <TableCell className="text-right text-slate-600">
                      {unitPrice ? `${unitPrice.toLocaleString()}원` : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(item.id, parseInt(e.target.value) || 1)
                        }
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-right text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                      />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {subtotal ? `${subtotal.toLocaleString()}원` : '-'}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        aria-label="항목 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3} className="text-right font-semibold">
                합계
              </TableCell>
              <TableCell className="text-right font-bold text-slate-900">
                {totalAmount.toLocaleString()}원
              </TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      {/* 오류/성공 메시지 */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* 액션 버튼 */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleSave} disabled={isSaving} variant="default" className="gap-2">
          {isSaving ? (
            <>저장 중...</>
          ) : (
            <>
              <Save className="h-4 w-4" />
              저장
            </>
          )}
        </Button>

        {/* 이메일 발송 Dialog */}
        <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              disabled={purchaseOrder.status === 'sent'}
              className="gap-2"
            >
              <Mail className="h-4 w-4" />
              {purchaseOrder.status === 'sent' ? '발송 완료' : '이메일 발송'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>이메일 발송 확인</DialogTitle>
              <DialogDescription>
                <strong>{purchaseOrder.supplier?.name ?? '공급업체'}</strong>
                ({purchaseOrder.supplier?.email ?? '이메일 미설정'})에게
                발주서를 이메일로 발송합니다.
              </DialogDescription>
            </DialogHeader>
            <div className="py-2 text-sm text-slate-600">
              <p>합계: <strong>{totalAmount.toLocaleString()}원</strong></p>
              <p>상품 수: <strong>{items.length}종</strong></p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEmailDialogOpen(false)}>
                취소
              </Button>
              <Button onClick={handleSendEmail} disabled={isSending} className="gap-2">
                {isSending ? (
                  <>발송 중...</>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    발송
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button
          variant="outline"
          onClick={handleDownloadExcel}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          Excel 다운로드
        </Button>
      </div>
    </div>
  )
}
