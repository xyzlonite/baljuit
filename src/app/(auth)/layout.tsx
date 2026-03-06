// 인증 페이지용 레이아웃 - 화면 중앙 정렬
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md">{children}</div>
    </div>
  )
}
