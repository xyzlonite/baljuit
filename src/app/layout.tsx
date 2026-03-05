import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '발주잇 - 소규모 셀러를 위한 발주 관리',
  description: '소규모 온라인 셀러를 위한 경량 발주 관리 도구',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
