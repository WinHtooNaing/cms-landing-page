import { CMS_DOCUMENT_KEYS } from "@/lib/cms-key"
import { axiosInstance } from "@/api/axiosInstance"
export interface AboutPageResponse {
  data: {
    sections: AboutSection[]
  }
}

export interface AboutSection {
  key: string
  content: Record<string, string>
  items: {
    content: {
      title?: string
      description?: string
    }
  }[]
}

export const getAboutSection = async () => {
  const response = await axiosInstance.get<AboutPageResponse>(
    `/cms/pages/${CMS_DOCUMENT_KEYS.ABOUT_US}`
  )
  return response.data
}
