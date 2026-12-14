import { axiosInstance } from "@/api/axiosInstance"

export type OrderListResponse = {
  data: {
    items: {
      id: string
      orderNumber: string
      status: string
      totalAmount: number
      shippingName: string
      shippingAddress: string
      shippingPhone: string
      createdAt: string
      items: {
        id: string
        productId: string
        productName: string
        unitPrice: number
        quantity: number
        subtotal: number
      }[]
    }[]
  }
}

export const getOrders = async () => {
  const response = await axiosInstance.get<OrderListResponse>("/orders")
  return response.data
}
