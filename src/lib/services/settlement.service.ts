import * as XLSX from 'xlsx'
import { getMonthlySettlement } from '@/lib/db/queries/settlements'

export interface SettlementProduct {
  productName: string
  sku: string
  revenue: number
  cost: number
  margin: number
  marginRate: number | null
}

export interface MonthlySettlement {
  totalPurchase: number
  totalSales: number
  bySupplier: { supplierName: string; amount: number }[]
  byProduct: SettlementProduct[]
}

// @MX:ANCHOR: 정산 서비스 - 월별 매입/매출 계산 및 엑셀 내보내기
// @MX:REASON: API 라우트에서 직접 호출되는 서비스 레이어
export class SettlementService {
  // 월별 정산 데이터 조회 및 마진 계산
  async getMonthly(userId: string, year: number, month: number): Promise<MonthlySettlement> {
    const raw = await getMonthlySettlement(userId, year, month)

    const byProduct: SettlementProduct[] = raw.byProduct.map((p) => {
      const margin = p.revenue - p.cost
      // 공급가 0원이거나 판매가 0원인 경우 마진율 null (N/A)
      const marginRate = p.supplyPrice === 0 || p.revenue === 0
        ? null
        : (margin / p.revenue) * 100

      return {
        productName: p.productName,
        sku: p.sku,
        revenue: p.revenue,
        cost: p.cost,
        margin,
        marginRate,
      }
    })

    return {
      totalPurchase: raw.totalPurchase,
      totalSales: raw.totalSales,
      bySupplier: raw.bySupplier,
      byProduct,
    }
  }

  // 엑셀 파일 생성: Sheet1(월별 요약), Sheet2(상품별 마진), Sheet3(공급업체별 매입)
  async exportToExcel(userId: string, startDate: Date, _endDate: Date): Promise<Buffer> {
    const year = startDate.getFullYear()
    const month = startDate.getMonth() + 1
    const data = await this.getMonthly(userId, year, month)

    const workbook = XLSX.utils.book_new()

    // Sheet1: 월별 요약
    const summaryData = [
      ['항목', '금액'],
      ['총 매입', data.totalPurchase],
      ['총 매출', data.totalSales],
      ['순이익', data.totalSales - data.totalPurchase],
      ['마진율(%)', data.totalSales > 0
        ? (((data.totalSales - data.totalPurchase) / data.totalSales) * 100).toFixed(2)
        : 'N/A'],
    ]
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(workbook, summarySheet, '월별 요약')

    // Sheet2: 상품별 마진
    const productHeaders = ['상품명', 'SKU', '판매가', '공급가', '마진(원)', '마진율(%)']
    const productRows = data.byProduct.map((p) => [
      p.productName,
      p.sku,
      p.revenue,
      p.cost,
      p.margin,
      p.marginRate !== null ? p.marginRate.toFixed(2) : 'N/A',
    ])
    const productSheet = XLSX.utils.aoa_to_sheet([productHeaders, ...productRows])
    XLSX.utils.book_append_sheet(workbook, productSheet, '상품별 마진')

    // Sheet3: 공급업체별 매입
    const supplierHeaders = ['공급업체', '이번달 매입액']
    const supplierRows = data.bySupplier.map((s) => [s.supplierName, s.amount])
    const supplierSheet = XLSX.utils.aoa_to_sheet([supplierHeaders, ...supplierRows])
    XLSX.utils.book_append_sheet(workbook, supplierSheet, '공급업체별 매입')

    // Buffer로 변환
    const xlsxBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
    return Buffer.from(xlsxBuffer)
  }
}
