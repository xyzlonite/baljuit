export interface PurchaseOrderSentEmailData {
  supplierName: string
  totalAmount: string
  date: string
}

export function getPurchaseOrderSentEmail(data: PurchaseOrderSentEmailData): {
  subject: string
  html: string
} {
  return {
    subject: `[발주잇] ${data.supplierName} 발주서가 발송되었습니다`,
    html: `<p>발주서가 성공적으로 발송되었습니다.</p>
           <p>공급업체: ${data.supplierName}</p>
           <p>총액: ${data.totalAmount}원</p>
           <p>발송일: ${data.date}</p>`,
  }
}
