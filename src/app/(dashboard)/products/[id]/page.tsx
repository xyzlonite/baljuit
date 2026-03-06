import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { productService } from '@/lib/services/product.service'
import { supplierService } from '@/lib/services/supplier.service'
import { ProductForm } from '@/components/products/ProductForm'
import { ChannelMappingForm } from '@/components/products/ChannelMappingForm'

interface ProductDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const { id } = await params

  let product
  let mappings
  let suppliers

  try {
    ;[product, mappings, suppliers] = await Promise.all([
      productService.getById(session.user.id, id),
      productService.getMappings(session.user.id, id),
      supplierService.list(session.user.id),
    ])
  } catch {
    notFound()
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="/products" className="text-sm text-slate-500 hover:text-slate-700">
          ← 상품 목록으로
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">상품 수정</h1>
        <p className="mt-1 text-sm text-slate-500">
          {product.sku} · {product.name}
        </p>
      </div>

      {/* 상품 정보 */}
      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">기본 정보</h2>
        <ProductForm product={product} suppliers={suppliers} />
      </div>

      {/* 채널 매핑 */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">채널 매핑</h2>
        <ChannelMappingForm productId={id} mappings={mappings} />
      </div>
    </div>
  )
}
