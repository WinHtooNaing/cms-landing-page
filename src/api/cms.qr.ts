import { CMS_DOCUMENT_KEYS } from "@/lib/cms-key"
import { axiosInstance } from "./axiosInstance"

export type PaymentQRResponse = {
  data: {
    sections: {
        key: string
        imageUrl: string
    }[]
  }
}

export const getPaymentQRSection = async () => {
  const response = await axiosInstance.get<PaymentQRResponse>(`/cms/pages/${CMS_DOCUMENT_KEYS.PAYMENT_QR}`)
  return response.data
}
