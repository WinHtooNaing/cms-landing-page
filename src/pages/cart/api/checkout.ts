import { axiosInstance } from "@/api/axiosInstance"

export type CreateOrderPayload = {
  paymentMethod: "MANUAL"
  shippingName: string
  shippingPhone: string
  shippingAddress: string
  note: string
  items: {
    productId: string
    quantity: number
  }[]
}

export type CreateOrderResponse = {
  success?: boolean
  message?: string
  orderId?: string
  data?: {
    id?: string
    orderId?: string
  }
}

export const createOrder = async (payload: CreateOrderPayload) => {
  const response = await axiosInstance.post<CreateOrderResponse>(
    "/orders",
    payload
  )
  return response.data
}
