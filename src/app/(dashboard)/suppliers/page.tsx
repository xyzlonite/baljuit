import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { SupplierTable } from '@/components/suppliers/SupplierTable'
import { Button } from '@/components/ui/button'
import { Building2 } from 'lucide-react'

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
  const usagePercent = userPlan === 'free' ? Math.min((suppliers.length / FREE_PLAN_LIMIT) * 100, 100) : 0

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-slate-100 p-2">
            <Building2 className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">공급업체 관리</h1>
            {userPlan === 'free' ? (
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>{suppliers.length}개 / 최대 {FREE_PLAN_LIMIT}개</span>
                  {isAtLimit && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      한도 도달
                    </span>
                  )}
                </div>
                {/* 프로그레스 바 */}
                <div className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usagePercent >= 100
                        ? 'bg-red-500'
                        : usagePercent >= 67
                          ? 'bg-amber-500'
                          : 'bg-blue-500'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">총 {suppliers.length}개</p>
            )}
          </div>
        </div>
        <Button asChild disabled={isAtLimit}>
          <Link href="/suppliers/new">공급업체 추가</Link>
        </Button>
      </div>

      {/* 테이블 */}
      <SupplierTable suppliers={suppliers} />
    </div>
  )
}
