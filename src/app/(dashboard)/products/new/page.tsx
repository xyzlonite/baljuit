import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { ProductForm } from '@/components/products/ProductForm'

export default async function NewProductPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const suppliers = await supplierService.list(session.user.id)

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="/products" className="text-sm text-slate-500 hover:text-slate-700">
          ← 상품 목록으로
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">상품 추가</h1>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <ProductForm suppliers={suppliers} />
      </div>
    </div>
  )
}
