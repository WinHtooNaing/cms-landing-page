import { getHomeSection } from "@/api/cms.home"
import CategoryList from "@/components/homepage/CategoryList"
import { ImageCaarousel } from "@/components/homepage/ImageCarousel"
import BrandList from "@/components/homepage/BrandList"
import ProductLists from "@/components/homepage/ProductLists"
import { useQuery } from "@tanstack/react-query"
import { HOME_SECTION_KEYS } from "@/lib/cms-key"
import CarouselSkeleton from "@/components/skeleton/CarouselSkeleton"
import ProductSkeleton from "@/components/skeleton/ProductSkeleton"
import CategorySkeleton from "@/components/skeleton/CategorySkeleton"
import { Skeleton } from "@/components/ui/skeleton"
const Homepage = () => {
  const { data: sections = [], isPending } = useQuery({
    queryKey: ["home"],
    queryFn: async () => {
      const response = await getHomeSection()
      return response.data.sections
    },
  })
  if (isPending) {
    return (
      <div className="mx-auto mt-30 w-[90%] space-y-16">
        <CarouselSkeleton />
        <section aria-label="Loading categories">
          <div className="mb-8 space-y-2 px-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        </section>
        <section aria-label="Loading brands">
          <div className="mb-8 space-y-2 px-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-white/50 bg-white/30 p-3 shadow-lg"
              >
                <Skeleton className="h-52 w-full rounded-xl" />
                <Skeleton className="mx-2 my-4 h-5 w-2/3" />
              </div>
            ))}
          </div>
        </section>
        <section aria-label="Loading products">
          <Skeleton className="mx-auto mb-10 h-10 w-64 max-w-full" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        </section>
      </div>
    )
  }
  const image_carousel = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.IMAGE_CAROUSEL
  )
  const category = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.CATEGORY
  )
  const collection = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.COLLECTION
  )

  return (
    <div className="mx-auto mt-30 w-[90%]">
      <ImageCaarousel slides={image_carousel?.items ?? []} />
      <ProductLists data={collection?.items ?? []} />
      <CategoryList data={category?.items ?? []} />
      <BrandList />
    </div>
  )
}

export default Homepage
