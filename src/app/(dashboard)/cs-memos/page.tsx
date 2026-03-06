import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { csMemoService } from '@/lib/services/cs-memo.service'
import { CsMemoPageClient } from './CsMemoPageClient'

export const metadata = {
  title: 'CS 메모',
}

export default async function CsMemosPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; startDate?: string; endDate?: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const params = await searchParams

  // 필터 파싱
  const filters = {
    tag: params.tag,
    startDate: params.startDate ? new Date(params.startDate) : undefined,
    endDate: params.endDate ? new Date(params.endDate) : undefined,
  }

  const memos = await csMemoService.list(session.user.id, filters)

  // 사용 중인 태그 목록 추출 (드롭다운용)
  const allTags = Array.from(
    new Set(memos.flatMap((m) => m.tags ?? [])),
  ).sort()

  return (
    <div className="container mx-auto px-4 py-6">
      <CsMemoPageClient
        initialMemos={memos}
        allTags={allTags}
        currentTag={params.tag}
        currentStartDate={params.startDate}
        currentEndDate={params.endDate}
      />
    </div>
  )
}
