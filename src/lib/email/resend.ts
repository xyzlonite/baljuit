import { Resend } from 'resend'

// lazy 초기화: 빌드 시 API 키 없이 인스턴스화 방지
let _resend: Resend | null = null

function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}

export interface SendPurchaseOrderEmailOptions {
  to: string
  supplierName: string
  date: string
  senderName: string
  excelBuffer: Buffer
}

// @MX:ANCHOR: 발주서 이메일 발송 함수
// @MX:REASON: PurchaseOrderService.sendEmail에서 호출되는 외부 연동 포인트
export async function sendPurchaseOrderEmail(
  options: SendPurchaseOrderEmailOptions,
): Promise<void> {
  const resend = getResend()
  await resend.emails.send({
    from: 'noreply@baljuit.com',
    to: options.to,
    subject: `[발주잇] ${options.supplierName} 발주서 - ${options.date}`,
    html: `<p>안녕하세요, ${options.supplierName} 담당자님.</p>
           <p>${options.senderName}님의 발주서를 첨부합니다.</p>`,
    attachments: [
      {
        filename: `purchase-order-${options.date}.xlsx`,
        content: options.excelBuffer,
      },
    ],
  })
}
