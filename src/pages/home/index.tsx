import { useQuery } from "@tanstack/react-query"
import { RotateCw } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import ProductSkeleton from "@/components/skeleton/ProductSkeleton"
import { HOME_SECTION_KEYS } from "@/lib/cms-key"
import { getHomeSection } from "./api/cms.home"
import HeroCarousel from "./components/HeroCarousel"
import BenefitsStrip from "./components/BenefitsStrip"
import CategoryShowcase from "./components/CategoryShowcase"
import NewArrivals from "./components/NewArrivals"
import PromoBanner from "./components/PromoBanner"
import BrandStrip from "./components/BrandStrip"

const HomeSkeleton = () => (
  <div className="wrap space-y-6 pt-4 sm:pt-6" aria-label="Loading storefront">
    <Skeleton className="h-[600px] w-full rounded-[1.75rem] sm:rounded-[2.25rem] lg:h-[640px]" />
    <div className="grid grid-cols-1 gap-1 overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-3.5 bg-card p-5">
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3 rounded-full" />
            <Skeleton className="h-3 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
    <div className="space-y-6 pt-12">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28 rounded-full" />
        <Skeleton className="h-9 w-72 max-w-full rounded-lg" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-[300px] w-full rounded-[1.75rem]" />
        <Skeleton className="h-[300px] w-full rounded-[1.75rem]" />
      </div>
    </div>
    <div className="space-y-6 pt-12">
      <Skeleton className="h-9 w-56 rounded-lg" />
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <ProductSkeleton key={index} />
        ))}
      </div>
    </div>
  </div>
)

const Homepage = () => {
  const {
    data: sections = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["home"],
    queryFn: async () => (await getHomeSection()).data.sections,
  })

  if (isPending) return <HomeSkeleton />

  if (isError) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center gap-4 pt-10 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">
          We couldn't load the storefront
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Something went wrong while fetching the latest collections. Check
          your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    )
  }

  const imageCarousel = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.IMAGE_CAROUSEL
  )
  const category = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.CATEGORY
  )
  const collection = sections.find(
    ({ key }) => key === HOME_SECTION_KEYS.COLLECTION
  )

  return (
    <div className="pb-4">
      <HeroCarousel slides={imageCarousel?.items ?? []} />
      <BenefitsStrip />
      <CategoryShowcase data={category?.items ?? []} />
      <NewArrivals data={collection?.items ?? []} />
      <PromoBanner />
      <BrandStrip />
    </div>
  )
}

export default Homepage
