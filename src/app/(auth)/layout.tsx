// 인증 페이지용 레이아웃 - 페이지 자체가 전체 화면 레이아웃을 처리
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
