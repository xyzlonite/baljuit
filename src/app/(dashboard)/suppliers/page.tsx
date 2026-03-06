import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { SupplierTable } from '@/components/suppliers/SupplierTable'
import { Button } from '@/components/ui/button'

// 무료 플랜 공급업체 최대 수
const FREE_PLAN_LIMIT = 3

export default async function SuppliersPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const suppliers = await supplierService.list(session.user.id)
  const userPlan = (session.user as { plan?: string }).plan ?? 'free'
  const isAtLimit = userPlan === 'free' && suppliers.length >= FREE_PLAN_LIMIT

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">공급업체 관리</h1>
          <p className="mt-1 text-sm text-slate-500">
            총 {suppliers.length}개
            {userPlan === 'free' && ` / 무료 플랜 최대 ${FREE_PLAN_LIMIT}개`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isAtLimit && (
            <span className="text-sm text-amber-600">
              무료 플랜 한도에 도달했습니다
            </span>
          )}
          <Button asChild disabled={isAtLimit}>
            <Link href="/suppliers/new">공급업체 추가</Link>
          </Button>
        </div>
      </div>

      {/* 테이블 */}
      <SupplierTable suppliers={suppliers} />
    </div>
  )
}
