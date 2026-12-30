export type Product = {
  id: string
  slug?: string
  sku?: string
  category: {
    id: string
    name: string
    slug?: string
  }
  brand?: {
    id: string
    name: string
    slug?: string
    imageUrl?: string
  } | null
  name: string
  description: string
  price: number
  originalPrice: number | null
  discountPercentage: number | null
  stock: {
    availableQuantity: number
    inStock: boolean
  }
  imageUrl: string
  isActive: boolean
}

export type ProductListResponse = {
  data: {
    items: Product[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export type ProductDetailResponse = {
  data: Product
}
