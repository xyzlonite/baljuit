import {
  getSuppliersByUserId,
  getSupplierById,
  getSupplierByUserIdAndName,
  countSuppliersByUserId,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  type Supplier,
} from '@/lib/db/queries/suppliers'
import { countProductsBySupplierId } from '@/lib/db/queries/products'
import type { SupplierInput, SupplierUpdateInput } from '@/lib/validators/supplier.schema'

// 무료 플랜의 공급업체 최대 생성 수
const FREE_PLAN_SUPPLIER_LIMIT = 3

export class SupplierService {
  // 공급업체 생성
  async create(
    userId: string,
    data: Omit<SupplierInput, 'name'> & { name: string },
    plan: string = 'free',
  ): Promise<Supplier> {
    // 무료 플랜 한도 확인
    if (plan === 'free') {
      const currentCount = await countSuppliersByUserId(userId)
      if (currentCount >= FREE_PLAN_SUPPLIER_LIMIT) {
        throw new Error('플랜 한도를 초과했습니다')
      }
    }

    // 동일 사용자의 이름 중복 확인
    const existing = await getSupplierByUserIdAndName(userId, data.name)
    if (existing) {
      throw new Error('이미 존재하는 공급업체 이름입니다')
    }

    return createSupplier({ userId, ...data })
  }

  // 공급업체 목록 조회
  async list(userId: string): Promise<Supplier[]> {
    return getSuppliersByUserId(userId)
  }

  // 공급업체 단건 조회 (소유권 확인 포함)
  async getById(userId: string, id: string): Promise<Supplier> {
    const supplier = await getSupplierById(id)
    if (!supplier || supplier.userId !== userId) {
      throw new Error('공급업체를 찾을 수 없습니다')
    }
    return supplier
  }

  // 공급업체 업데이트
  async update(userId: string, id: string, data: SupplierUpdateInput): Promise<Supplier> {
    const supplier = await getSupplierById(id)
    if (!supplier || supplier.userId !== userId) {
      throw new Error('공급업체를 찾을 수 없습니다')
    }
    return updateSupplier(id, data)
  }

  // 공급업체 삭제
  async delete(userId: string, id: string): Promise<void> {
    const supplier = await getSupplierById(id)
    if (!supplier || supplier.userId !== userId) {
      throw new Error('공급업체를 찾을 수 없습니다')
    }

    // 연결된 상품 확인
    const linkedProductCount = await countProductsBySupplierId(id)
    if (linkedProductCount > 0) {
      throw new Error('연결된 상품이 있어 공급업체를 삭제할 수 없습니다')
    }

    return deleteSupplier(id)
  }
}

// 싱글톤 인스턴스 export
export const supplierService = new SupplierService()
