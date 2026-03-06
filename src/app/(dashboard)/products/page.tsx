import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { ProductTable } from '@/components/products/ProductTable'
import { Button } from '@/components/ui/button'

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

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">상품 관리</h1>
          <p className="mt-1 text-sm text-slate-500">
            총 {total}개
            {userPlan === 'free' && ` / 무료 플랜 최대 ${FREE_PLAN_LIMIT}개`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isAtLimit && (
            <span className="text-sm text-amber-600">무료 플랜 한도에 도달했습니다</span>
          )}
          <Button asChild disabled={isAtLimit}>
            <Link href="/products/new">상품 추가</Link>
          </Button>
        </div>
      </div>

      {/* 테이블 */}
      <ProductTable products={products} total={total} page={page} limit={limit} />
    </div>
  )
}
