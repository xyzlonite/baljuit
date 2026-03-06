import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { supplierService } from '@/lib/services/supplier.service'
import { SupplierForm } from '@/components/suppliers/SupplierForm'

interface SupplierDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function SupplierDetailPage({ params }: SupplierDetailPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const { id } = await params

  let supplier
  try {
    supplier = await supplierService.getById(session.user.id, id)
  } catch {
    notFound()
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="/suppliers" className="text-sm text-slate-500 hover:text-slate-700">
          ← 공급업체 목록으로
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">공급업체 수정</h1>
        <p className="mt-1 text-sm text-slate-500">{supplier.name}</p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <SupplierForm supplier={supplier} />
      </div>
    </div>
  )
}
