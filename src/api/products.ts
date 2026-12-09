import { axiosInstance } from "./axiosInstance"

export type productProps = {
  data: {
    items: newCollectionProps[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}
export type productDetailProps = {
  data: newCollectionProps
}
export type stockProps = {
  availableQuantity: number
  inStock: boolean
}
export type newCollectionProps = {
  id: string
  category : {
    id : string
    name : string
  }
  name: string
  description: string
  price: number
  originalPrice: number
  discountPercentage: number
  stock: stockProps
  imageUrl: string
  isActive: boolean
}



export const newCollection = async () => {
  const response = await axiosInstance.get<productProps>(
    "/products?page=1&limit=8&sortOrder=desc"
  )
  return response.data
}

export const getProductDetail = async (id: string) => {
  const response = await axiosInstance.get<productDetailProps>(
    `/products/${id}`
  )
  return response.data
}
export const getAllProducts = async (
  page: number,
  limit: number,
  sortOrder: "asc" | "desc",
  categoryId?: string,
  search?: string,
   brandId?: string,
  hasDiscount?: boolean,
  minPrice?: number,
  maxPrice?: number,
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortOrder,
  })

  if (categoryId !== undefined) {
    params.set("categoryId", String(categoryId))
  }
  if (search) {
    params.set("search", search)
  }
  if (brandId) {
    params.set("brandId", brandId)
  }
  if (hasDiscount) {
    params.set("hasDiscount", "true")
  }
  if (minPrice !== undefined) {
    params.set("minPrice", String(minPrice))
  }
  if (maxPrice !== undefined) {
    params.set("maxPrice", String(maxPrice))
  }

  const response = await axiosInstance.get<productProps>(
    `/products?${params.toString()}`
  )
  return response.data
}

export const getProductsByCategory = async(categoryId: string)=>{
  const response = await axiosInstance.get<productProps>(
    `/products?page=1&limit=4&sortBy=createdAt&sortOrder=desc&categoryId=${categoryId}`
  )
  return response.data

}
