'use client'

import { Badge } from '@/components/ui/badge'

interface OrderStatusBadgeProps {
  status: string
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'outline'; className: string }> = {
  pending: {
    label: '대기중',
    variant: 'outline',
    className: 'bg-gray-100 text-gray-700 hover:bg-gray-100 border-gray-300',
  },
  ordered: {
    label: '주문완료',
    variant: 'default',
    className: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
  },
  shipped: {
    label: '배송중',
    variant: 'warning',
    className: 'bg-orange-100 text-orange-700 hover:bg-orange-100',
  },
  completed: {
    label: '완료',
    variant: 'success',
    className: 'bg-green-100 text-green-700 hover:bg-green-100',
  },
  cancelled: {
    label: '취소',
    variant: 'destructive',
    className: 'bg-red-100 text-red-700 hover:bg-red-100',
  },
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    variant: 'outline' as const,
    className: 'bg-gray-100 text-gray-700',
  }

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  )
}
