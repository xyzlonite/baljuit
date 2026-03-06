import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface PendingOrderAlertProps {
  count: number
}

// 미처리 주문 경고 알림 컴포넌트 - shadcn Alert 사용
export function PendingOrderAlert({ count }: PendingOrderAlertProps) {
  if (count === 0) return null

  return (
    <Alert variant="warning">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>미처리 주문 알림</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{count}건의 주문이 3일 이상 처리되지 않았습니다.</span>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="ml-4 border-amber-300 hover:bg-amber-100"
        >
          <Link href="/purchase-orders/generate">발주서 생성</Link>
        </Button>
      </AlertDescription>
    </Alert>
  )
}
