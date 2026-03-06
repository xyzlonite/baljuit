export interface DailyReminderEmailData {
  pendingCount: number
  userName: string
}

export function getDailyReminderEmail(data: DailyReminderEmailData): {
  subject: string
  html: string
} {
  return {
    subject: `[발주잇] 미발주 주문 ${data.pendingCount}건이 있습니다`,
    html: `<p>${data.userName}님, 안녕하세요.</p>
           <p>현재 미발주 상태의 주문이 ${data.pendingCount}건 있습니다.</p>
           <p><a href="https://baljuit.com/purchase-orders/generate">발주서 생성하기</a></p>`,
  }
}
