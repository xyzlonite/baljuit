import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { ProductTable } from '@/components/products/ProductTable'
import { Button } from '@/components/ui/button'
import { Package } from 'lucide-react'

// 무료 플랜 상품 최대 수
const FREE_PLAN_LIMIT = 50

interface ProductsPageProps {
  searchParams: Promise<{ page?: string; limit?: string; search?: string }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const params = await searchParams
  const page = parseInt(params.page ?? '1', 10)
  const limit = parseInt(params.limit ?? '20', 10)
  const search = params.search

  const { items: products, total } = await productService.list(session.user.id, {
    page,
    limit,
    search,
  })

  const userPlan = (session.user as { plan?: string }).plan ?? 'free'
  const isAtLimit = userPlan === 'free' && total >= FREE_PLAN_LIMIT
  const usagePercent = userPlan === 'free' ? Math.min((total / FREE_PLAN_LIMIT) * 100, 100) : 0

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-slate-100 p-2">
            <Package className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">상품 관리</h1>
            {userPlan === 'free' ? (
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>{total}개 / 최대 {FREE_PLAN_LIMIT}개</span>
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
                        : usagePercent >= 80
                          ? 'bg-amber-500'
                          : 'bg-blue-500'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">총 {total}개</p>
            )}
          </div>
        </div>
        <Button asChild disabled={isAtLimit}>
          <Link href="/products/new">상품 추가</Link>
        </Button>
      </div>

      {/* 테이블 */}
      <ProductTable products={products} total={total} page={page} limit={limit} />
    </div>
  )
}
