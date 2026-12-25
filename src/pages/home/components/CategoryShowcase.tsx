import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Skeleton } from "@/components/ui/skeleton"
import { getCategories } from "@/pages/products/api/categories"
import type { HomeSection } from "../api/cms.home"
import SectionHeader from "./SectionHeader"

type CategoryShowcaseProps = {
  data: HomeSection["items"]
}

const CategoryShowcase = ({ data }: CategoryShowcaseProps) => {
  const {
    data: categories,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await getCategories()).data,
  })

  const selectedIds = new Set(
    data
      .map((item) => item.content.category)
      .filter((categoryId): categoryId is string => Boolean(categoryId))
  )
  const visible = (categories ?? []).filter((category) =>
    selectedIds.has(String(category.id))
  )

  return (
    <section className="wrap mt-20" aria-labelledby="home-categories-title">
      <SectionHeader
        id="home-categories-title"
        eyebrow="Browse the edit"
        title="Shop by category"
        description="Find what you need faster — explore the collections our shoppers love most."
        action={{ label: "All products", to: "/products" }}
      />

      {isPending ? (
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex w-20 shrink-0 flex-col items-center gap-3 sm:w-24"
            >
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-3.5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="surface-card flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Categories could not be loaded right now.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="text-sm font-semibold text-primary underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : visible.length > 0 ? (
        <Carousel
          aria-label="Browse product categories"
          opts={{ align: "start", containScroll: "trimSnaps" }}
          className="px-10 sm:px-12"
        >
          <CarouselContent>
            {visible.map((category) => (
              <CarouselItem
                key={category.id}
                className="basis-1/3 sm:basis-1/4 lg:basis-1/6"
              >
                <Link
                  to={`/products?categoryId=${category.id}`}
                  className="group mx-auto flex w-20 flex-col items-center text-center sm:w-24"
                >
                  <span className="relative flex size-16 items-center justify-center overflow-hidden rounded-full border border-border bg-mist shadow-sm transition-all duration-300 group-hover:scale-[1.04] group-hover:border-primary/50 group-hover:shadow-md sm:size-20">
                    <img
                      src={category.imageUrl}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                  </span>
                  <span className="mt-2 line-clamp-2 text-xs leading-snug font-semibold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                    {category.name}
                  </span>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-0 z-10 size-9 border-border bg-card shadow-sm hover:border-primary hover:bg-primary hover:text-primary-foreground" />
          <CarouselNext className="right-0 z-10 size-9 border-border bg-card shadow-sm hover:border-primary hover:bg-primary hover:text-primary-foreground" />
        </Carousel>
      ) : null}
    </section>
  )
}

export default CategoryShowcase
