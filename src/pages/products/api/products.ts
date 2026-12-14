import { axiosInstance } from "@/api/axiosInstance"
import type { ProductListResponse } from "@/types/product"

export const getAllProducts = async (
  page: number,
  limit: number,
  sortOrder: "asc" | "desc",
  categoryId?: string,
  search?: string,
  brandId?: string,
  hasDiscount?: boolean,
  minPrice?: number,
  maxPrice?: number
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

  const response = await axiosInstance.get<ProductListResponse>(
    `/products?${params.toString()}`
  )
  return response.data
}

export const getNewCollection = async () => {
  const response = await axiosInstance.get<ProductListResponse>(
    "/products"
  )
  return response.data
}