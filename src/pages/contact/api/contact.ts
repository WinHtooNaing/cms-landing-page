import { CMS_DOCUMENT_KEYS } from "@/lib/cms-key"
import { axiosInstance } from "@/api/axiosInstance"
export interface ContactPageResponse {
  data: {
    sections: ContactSection[]
  }
}

export interface ContactSection {
  key: string
  content: {
    email: string
    phone: string
    address: string
    emailTitle: string
    phoneTitle: string
    closingTime: string
    openingTime: string
    workingDays: []
    addressTitle: string
    emailDescription: string

    phoneDescription: string
    addressDescription: string
    businessHoursTitle: string
    businessHoursDescription: string
  }
}

export const getContactSection = async () => {
  const response = await axiosInstance.get<ContactPageResponse>(
    `/cms/pages/${CMS_DOCUMENT_KEYS.CONTACT_US}`
  )
  return response.data
}
