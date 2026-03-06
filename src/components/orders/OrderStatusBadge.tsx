'use client'

import { Badge } from '@/components/ui/badge'

interface OrderStatusBadgeProps {
  status: string
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending: {
    label: '미처리',
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  ordered: {
    label: '발주완료',
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
  },
  shipped: {
    label: '배송중',
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
  },
  completed: {
    label: '완료',
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  cancelled: {
    label: '취소',
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
  },
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-200',
  }

  return (
    <Badge
      variant="outline"
      className={`${config.bg} ${config.text} ${config.border} hover:${config.bg} border font-medium`}
    >
      {config.label}
    </Badge>
  )
}
