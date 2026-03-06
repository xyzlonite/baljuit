'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { CHANNEL_OPTIONS } from '@/lib/validators/order.schema'

interface OrderItem {
  productName: string
  quantity: number
  unitPrice: number | ''
  supplyPrice: number | ''
}

const defaultItem: OrderItem = {
  productName: '',
  quantity: 1,
  unitPrice: '',
  supplyPrice: '',
}

export function OrderForm() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [channel, setChannel] = useState('manual')
  const [buyerName, setBuyerName] = useState('')
  const [buyerPhone, setBuyerPhone] = useState('')
  const [buyerAddress, setBuyerAddress] = useState('')
  const [orderedAt, setOrderedAt] = useState(
    new Date().toISOString().split('T')[0],
  )
  const [items, setItems] = useState<OrderItem[]>([{ ...defaultItem }])

  const addItem = () => {
    setItems((prev) => [...prev, { ...defaultItem }])
  }

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    )
  }

  const totalAmount = items.reduce((sum, item) => {
    const price = Number(item.unitPrice) || 0
    const qty = Number(item.quantity) || 0
    return sum + price * qty
  }, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // 기본 유효성 검사
    if (items.some((item) => !item.productName.trim())) {
      setError('모든 상품명을 입력해주세요')
      return
    }

    setSubmitting(true)
    try {
      const body = {
        channel,
        buyerName: buyerName || null,
        buyerPhone: buyerPhone || null,
        buyerAddress: buyerAddress || null,
        orderedAt: orderedAt ? new Date(orderedAt).toISOString() : null,
        items: items.map((item) => ({
          productName: item.productName,
          quantity: Number(item.quantity),
          unitPrice: item.unitPrice !== '' ? Number(item.unitPrice) : null,
          supplyPrice: item.supplyPrice !== '' ? Number(item.supplyPrice) : null,
        })),
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? '주문 생성에 실패했습니다')
        return
      }

      router.push('/orders')
      router.refresh()
    } catch {
      setError('주문 생성 중 오류가 발생했습니다')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 기본 정보 */}
      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">기본 정보</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="channel">채널 *</Label>
            <select
              id="channel"
              className="h-9 w-full rounded-md border border-slate-200 px-3 text-sm"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              {CHANNEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="orderedAt">주문일</Label>
            <Input
              id="orderedAt"
              type="date"
              value={orderedAt}
              onChange={(e) => setOrderedAt(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* 구매자 정보 */}
      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">구매자 정보</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="buyerName">구매자명</Label>
            <Input
              id="buyerName"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="홍길동"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="buyerPhone">연락처</Label>
            <Input
              id="buyerPhone"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="010-0000-0000"
            />
          </div>
          <div className="col-span-full space-y-1">
            <Label htmlFor="buyerAddress">주소</Label>
            <Input
              id="buyerAddress"
              value={buyerAddress}
              onChange={(e) => setBuyerAddress(e.target.value)}
              placeholder="배송 주소"
            />
          </div>
        </div>
      </Card>

      {/* 주문 상품 */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">주문 상품</h2>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            + 상품 추가
          </Button>
        </div>

        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-12 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3"
            >
              <div className="col-span-4 space-y-1">
                <Label className="text-xs text-slate-500">상품명 *</Label>
                <Input
                  value={item.productName}
                  onChange={(e) => updateItem(index, 'productName', e.target.value)}
                  placeholder="상품명"
                  className="h-8 text-sm"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs text-slate-500">수량</Label>
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                  className="h-8 text-sm"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs text-slate-500">판매가</Label>
                <Input
                  type="number"
                  min="0"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(index, 'unitPrice', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="0"
                  className="h-8 text-sm"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs text-slate-500">공급가</Label>
                <Input
                  type="number"
                  min="0"
                  value={item.supplyPrice}
                  onChange={(e) =>
                    updateItem(index, 'supplyPrice', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="0"
                  className="h-8 text-sm"
                />
              </div>
              <div className="col-span-2 flex items-end justify-end">
                {items.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs text-red-500 hover:text-red-700"
                    onClick={() => removeItem(index)}
                  >
                    삭제
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 총액 */}
        <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">총액:</span>
          <span className="ml-2 font-semibold text-slate-800">
            {totalAmount.toLocaleString('ko-KR')}원
          </span>
        </div>
      </Card>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? '등록 중...' : '주문 등록'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/orders')}
        >
          취소
        </Button>
      </div>
    </form>
  )
}
