import { CMS_DOCUMENT_KEYS } from "@/lib/cms-key"
import { axiosInstance } from "./axiosInstance"
export interface SiteSettingsSection {
  key: string
  type: string
  position: number
  content: {
    alt?: string
  }
  imageUrl: string | null
  items: unknown[]
}

export interface SiteSettingsResponse {
  success: boolean
  data: {
    key: string
    title: string
    seoTitle: string
    seoDescription: string
    ogImageUrl: string | null
    sections: SiteSettingsSection[]
  }
}

export const getLogoSection = async () => {
  const response = await axiosInstance.get<SiteSettingsResponse>(
    `/cms/pages/${CMS_DOCUMENT_KEYS.SITE_SETTINGS}`
  )
  return response.data
}
