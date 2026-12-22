import { axiosInstance } from "@/api/axiosInstance"

export type getBrandProps = {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
}
export type brandResponseProps = {
  data: {
    items: getBrandProps[]
  }
}

export const getBrands = async () => {
  const response = await axiosInstance.get<brandResponseProps>("/brands")
  return response.data
}
