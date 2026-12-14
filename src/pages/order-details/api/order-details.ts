import { axiosInstance } from "@/api/axiosInstance"

export type OrderMoney = string | number

export type OrderDetail = {
  id: string
  orderNumber: string
  userId: string
  status: string
  paymentMethod: string
  paymentStatus: string
  customer: {
    id: string
    name: string
    email: string
    phone: string
  }
  shipping: {
    name: string
    phone: string
    address: string
  }
  items: {
    id: string
    productId: string
    productName: string
    sku: string
    slug: string
    imageUrl: string
    unitPrice: OrderMoney
    quantity: number
    subtotal: OrderMoney
  }[]
  payment: {
    method: string
    status: string
    amount: OrderMoney
    transactionReference: string | null
    proofUrl: string | null
    paidAt: string | null
    attempts: {
      id: string
      method: string
      status: string
      amount: OrderMoney
      currency: string
      transactionReference: string | null
      proofUrl: string | null
      submittedAt: string | null
      reviewedAt: string | null
      paidAt: string | null
      createdAt: string
      updatedAt: string
    }[]
  }
  summary: {
    subtotal: OrderMoney
    totalAmount: OrderMoney
  }
  history: {
    id: string
    eventType: string
    status: string
    previousStatus: string | null
    note: string | null
    actor: {
      id: string
      name: string
    } | null
    createdAt: string
  }[]
  note: string | null
  createdAt: string
  updatedAt: string
}

export type OrderPaymentDetails = {
  id: string
  orderNumber: string
  paymentMethod: string
  paymentStatus: string
  totalAmount: OrderMoney
  paymentAttempts: {
    id: string
    method: string
    providerCode: string | null
    status: string
    amount: OrderMoney
    currency: string
    transactionReference: string | null
    proofUrl: string | null
    rejectionReason: string | null
    submittedAt: string | null
    reviewedAt: string | null
    paidAt: string | null
    createdAt: string
  }[]
}

type ApiDataResponse<T> = {
  success: boolean
  data: T
}

export const getOrderDetail = async (orderId: string) => {
  const response = await axiosInstance.get<ApiDataResponse<OrderDetail>>(
    `/orders/${encodeURIComponent(orderId)}`
  )
  return response.data.data
}

export const getOrderPaymentDetails = async (orderId: string) => {
  const response = await axiosInstance.get<
    ApiDataResponse<OrderPaymentDetails>
  >(`/payments/orders/${encodeURIComponent(orderId)}`)
  return response.data.data
}
