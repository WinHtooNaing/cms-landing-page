export type Product = {
  id: string
  category: {
    id: string
    name: string
  }
  name: string
  description: string
  price: number
  originalPrice: number
  discountPercentage: number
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
