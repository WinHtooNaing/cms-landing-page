import { axiosInstance } from "./axiosInstance"

export type ManualPaymentPayload = {
  providerCode: "KBZ_PAY" | "WAVE_MONEY"
  transactionReference: string
  image: File
}

type ManualPaymentResponse = {
  success?: boolean
  message?: string
}

export const submitManualPayment = async (
  orderId: string,
  payload: ManualPaymentPayload
) => {
  const formData = new FormData()
  formData.append("providerCode", payload.providerCode)
  formData.append("transactionReference", payload.transactionReference)
  formData.append("image", payload.image)

  const response = await axiosInstance.post<ManualPaymentResponse>(
    `/payments/orders/${orderId}/manual`,
    formData
  )
  return response.data
}
