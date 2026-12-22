import { axiosInstance } from "@/api/axiosInstance"
import type {
  ProductDetailResponse,
  ProductListResponse,
} from "@/types/product"

export const getProductDetail = async (id: string) => {
  const response = await axiosInstance.get<ProductDetailResponse>(
    `/products/${id}`
  )
  return response.data
}

export const getProductsByCategory = async (categoryId: string) => {
  const response = await axiosInstance.get<ProductListResponse>(
    `/products?page=1&limit=4&sortBy=createdAt&sortOrder=desc&categoryId=${categoryId}`
  )
  return response.data
}
