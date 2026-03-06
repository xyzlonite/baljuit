import Link from 'next/link'

interface PendingOrderAlertProps {
  count: number
}

// 미처리 주문 경고 배너 (3일 이상 누적된 경우)
export function PendingOrderAlert({ count }: PendingOrderAlertProps) {
  if (count === 0) return null

  return (
    <div className="flex items-center justify-between rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3">
      <p className="text-sm font-medium text-yellow-800">
        ⚠️ {count}건의 미발주 주문이 3일 이상 누적되었습니다.
      </p>
      <Link
        href="/purchase-orders/new"
        className="ml-4 shrink-0 rounded-md bg-yellow-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-700"
      >
        발주서 생성하기
      </Link>
    </div>
  )
}
