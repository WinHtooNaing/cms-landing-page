import { CMS_DOCUMENT_KEYS } from "@/lib/cms-key"
import { axiosInstance } from "@/api/axiosInstance"
export interface HomePageResponse {
  data: {
    sections: HomeSection[]
  }
}

export interface HomeSection {
  key: string
  items: {
    content: {
      title?: string
      imageUrl?: string
      description?: string
      productId?: string
      category?: string
    }
  }[]
}

export const getHomeSection = async () => {
  const response = await axiosInstance.get<HomePageResponse>(`/cms/pages/${CMS_DOCUMENT_KEYS.HOME}`)
  return response.data
}
