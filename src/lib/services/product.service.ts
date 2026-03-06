import {
  getProductById,
  getProductByUserIdAndSku,
  countProductsByUserId,
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getMappingsByProductId,
  createMapping,
  getMappingById,
  deleteMapping,
  type Product,
  type ChannelProductMapping,
} from '@/lib/db/queries/products'

// 무료 플랜의 상품 최대 생성 수
const FREE_PLAN_PRODUCT_LIMIT = 50

export type NewProductData = {
  sku: string
  name: string
  supplierId?: string | null
  costPrice?: string | null
  sellPrice?: string | null
  [key: string]: unknown
}

export type NewMappingData = {
  channel: string
  channelProductName?: string | null
  channelProductId: string
}

export class ProductService {
  // 상품 생성
  async create(
    userId: string,
    data: NewProductData,
    plan: string = 'free',
  ): Promise<Product> {
    // 가격 유효성 검증 (supplyPrice/sellingPrice 또는 costPrice/sellPrice 모두 지원)
    const supplyPrice = (data.supplyPrice as string | null | undefined) ?? data.costPrice
    const sellingPrice = (data.sellingPrice as string | null | undefined) ?? data.sellPrice

    if (supplyPrice !== undefined && supplyPrice !== null && supplyPrice !== '') {
      const price = parseFloat(supplyPrice)
      if (!isNaN(price) && price < 0) {
        throw new Error('가격은 0 이상이어야 합니다')
      }
    }
    if (sellingPrice !== undefined && sellingPrice !== null && sellingPrice !== '') {
      const price = parseFloat(sellingPrice)
      if (!isNaN(price) && price < 0) {
        throw new Error('가격은 0 이상이어야 합니다')
      }
    }

    // 무료 플랜 한도 확인
    if (plan === 'free') {
      const currentCount = await countProductsByUserId(userId)
      if (currentCount >= FREE_PLAN_PRODUCT_LIMIT) {
        throw new Error('플랜 한도를 초과했습니다')
      }
    }

    // 동일 사용자의 SKU 중복 확인
    const existing = await getProductByUserIdAndSku(userId, data.sku)
    if (existing) {
      throw new Error('이미 존재하는 SKU입니다')
    }

    return createProduct({ userId, ...data })
  }

  // 상품 목록 조회 (페이지네이션 + 검색)
  async list(
    userId: string,
    options: { page: number; limit: number; search?: string },
  ): Promise<{ items: Product[]; total: number }> {
    return listProducts(userId, options)
  }

  // 상품 단건 조회 (소유권 확인 포함)
  async getById(userId: string, id: string): Promise<Product> {
    const product = await getProductById(id)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }
    return product
  }

  // 상품 업데이트
  async update(
    userId: string,
    id: string,
    data: Partial<NewProductData>,
  ): Promise<Product> {
    const product = await getProductById(id)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }
    return updateProduct(id, data)
  }

  // 상품 삭제
  async delete(userId: string, id: string): Promise<void> {
    const product = await getProductById(id)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }
    return deleteProduct(id)
  }

  // 채널 매핑 목록 조회
  async getMappings(userId: string, productId: string): Promise<ChannelProductMapping[]> {
    const product = await getProductById(productId)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }
    return getMappingsByProductId(productId)
  }

  // 채널 매핑 추가
  async addMapping(
    userId: string,
    productId: string,
    data: NewMappingData,
  ): Promise<ChannelProductMapping> {
    const product = await getProductById(productId)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }
    return createMapping({ productId, ...data })
  }

  // 채널 매핑 삭제
  async deleteMapping(userId: string, productId: string, mappingId: string): Promise<void> {
    const product = await getProductById(productId)
    if (!product || product.userId !== userId) {
      throw new Error('상품을 찾을 수 없습니다')
    }

    const mapping = await getMappingById(mappingId)
    if (!mapping || mapping.productId !== productId) {
      throw new Error('매핑을 찾을 수 없습니다')
    }

    return deleteMapping(mappingId)
  }
}

// 싱글톤 인스턴스 export
export const productService = new ProductService()
