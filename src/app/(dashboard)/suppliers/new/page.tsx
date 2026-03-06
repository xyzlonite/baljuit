import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { SupplierForm } from '@/components/suppliers/SupplierForm'

export default async function NewSupplierPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="/suppliers" className="text-sm text-slate-500 hover:text-slate-700">
          ← 공급업체 목록으로
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">공급업체 추가</h1>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <SupplierForm />
      </div>
    </div>
  )
}
