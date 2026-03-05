import * as XLSX from 'xlsx'
import { parse as parseHtml } from 'node-html-parser'
import type { InthemarketSession, InthemarketRawOrder } from '../types'
import { fetchWithSession } from '../session'

const BASE_URL = 'https://inthemarket.co.kr/subAdmin'

export async function scrapeOrders(
  session: InthemarketSession,
  startDate: string, // YYYY-MM-DD
  endDate: string, // YYYY-MM-DD
): Promise<InthemarketRawOrder[]> {
  // Step 1: Extract _PVSC, _search_que tokens from list page
  const listUrl = `${BASE_URL}/_order_product.list.php?mode=search&pass_sdate=${startDate}&pass_edate=${endDate}&pass_sendstatus=`
  const listResponse = await fetchWithSession(listUrl, session)

  if (!listResponse.ok) {
    throw new Error(
      `Failed to fetch order list: ${listResponse.status}`,
    )
  }

  const listHtml = await listResponse.text()
  const { pvsc, searchQue } = extractTokens(listHtml)

  // Step 2: Request Excel download
  const excelFormData = new URLSearchParams({
    _mode: 'get_search_excel',
    _PVSC: pvsc,
    _search_que: searchQue,
    pass_sdate: startDate,
    pass_edate: endDate,
    pass_sendstatus: '',
  })

  const excelResponse = await fetchWithSession(
    `${BASE_URL}/_order_product.pro.php`,
    session,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: excelFormData.toString(),
    },
  )

  if (!excelResponse.ok) {
    throw new Error(
      `Failed to download order excel: ${excelResponse.status}`,
    )
  }

  const buffer = await excelResponse.arrayBuffer()
  return parseOrderExcel(buffer)
}

function extractTokens(html: string): { pvsc: string; searchQue: string } {
  const root = parseHtml(html)

  const pvscInput = root.querySelector('input[name="_PVSC"]')
  const searchQueInput = root.querySelector('input[name="_search_que"]')

  return {
    pvsc: pvscInput?.getAttribute('value') ?? '',
    searchQue: searchQueInput?.getAttribute('value') ?? '',
  }
}

function parseOrderExcel(buffer: ArrayBuffer): InthemarketRawOrder[] {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]

  if (!sheetName) return []

  const sheet = workbook.Sheets[sheetName]
  if (!sheet) return []

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    header: 1,
  })

  if (rows.length < 2) return []

  // Skip header row
  const dataRows = rows.slice(1)

  return dataRows
    .filter((row) => Array.isArray(row) && row.length > 0 && row[0])
    .map((row) => mapExcelRowToOrder(row as unknown as unknown[]))
    .filter((order): order is InthemarketRawOrder => order !== null)
}

function mapExcelRowToOrder(row: unknown[]): InthemarketRawOrder | null {
  // Parse based on Inthemarket Excel column order
  try {
    return {
      orderNo: String(row[0] ?? ''),
      orderDate: String(row[1] ?? ''),
      productCode: String(row[2] ?? ''),
      productName: String(row[3] ?? ''),
      optionName: String(row[4] ?? ''),
      quantity: Number(row[5] ?? 0),
      price: Number(row[6] ?? 0),
      buyerName: String(row[7] ?? ''),
      buyerPhone: String(row[8] ?? ''),
      receiverName: String(row[9] ?? ''),
      receiverPhone: String(row[10] ?? ''),
      receiverAddress: String(row[11] ?? ''),
      deliveryMemo: String(row[12] ?? ''),
      deliveryStatus: String(row[13] ?? '배송준비'),
      trackingNo: String(row[14] ?? ''),
      courierName: String(row[15] ?? ''),
    }
  } catch {
    return null
  }
}
