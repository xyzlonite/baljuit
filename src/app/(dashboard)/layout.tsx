export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="container mx-auto flex h-14 items-center px-4">
          <a href="/" className="text-lg font-bold text-slate-900">
            발주잇
          </a>
          <div className="ml-8 flex gap-4 text-sm">
            <a href="/integrations" className="text-slate-600 hover:text-slate-900">채널 연동</a>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  )
}
