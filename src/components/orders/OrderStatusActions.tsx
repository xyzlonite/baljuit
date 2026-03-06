'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ORDER_STATUS_OPTIONS } from '@/lib/validators/order.schema'

interface OrderStatusActionsProps {
  orderId: string
  nextStatuses: string[]
}

export function OrderStatusActions({ orderId, nextStatuses }: OrderStatusActionsProps) {
  const router = useRouter()
  const [changingStatus, setChangingStatus] = useState<string | null>(null)

  if (nextStatuses.length === 0) return null

  const handleStatusChange = async (newStatus: string) => {
    setChangingStatus(newStatus)
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) {
        const data = await res.json()
        alert(data.error ?? '상태 변경에 실패했습니다')
        return
      }
      router.refresh()
    } finally {
      setChangingStatus(null)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {nextStatuses.map((status) => (
        <Button
          key={status}
          variant="outline"
          size="sm"
          disabled={changingStatus !== null}
          onClick={() => handleStatusChange(status)}
          className="gap-1.5"
        >
          {changingStatus === status ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          )}
          {ORDER_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status}
          으로 변경
        </Button>
      ))}
    </div>
  )
}
