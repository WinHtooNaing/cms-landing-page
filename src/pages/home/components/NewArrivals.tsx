import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"

import ProductCard from "@/components/products/ProductCard"
import ProductSkeleton from "@/components/skeleton/ProductSkeleton"
import { getNewCollection } from "@/pages/products/api/products"
import type { HomeSection } from "../api/cms.home"
import SectionHeader from "./SectionHeader"

type NewArrivalsProps = {
  data: HomeSection["items"]
}

const NewArrivals = ({ data }: NewArrivalsProps) => {
  const { data: collection, isPending, isError, refetch } = useQuery({
    queryKey: ["collection"],
    queryFn: async () => (await getNewCollection()).data.items,
  })

  const collectionIds = new Set(
    (data ?? []).map((item) => String(item.content.productId))
  )
  const products = (collection ?? [])
    .filter((product) => collectionIds.has(String(product.id)))
    .slice(0, 8)

  if (!isPending && !isError && products.length === 0) return null

  return (
    <section className="wrap mt-20 scroll-mt-28" aria-labelledby="new-arrivals-title">
      <SectionHeader
        id="new-arrivals-title"
        eyebrow="Fresh this week"
        title="New arrivals"
        description="The latest additions to our shelves — handpicked for the way you live, work and unwind."
        action={{ label: "View all products", to: "/products" }}
      />

      {isError ? (
        <div className="surface-card flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            New arrivals could not be loaded right now.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="text-sm font-semibold text-primary underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : isPending ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>

          <div className="mt-8 flex justify-center sm:hidden">
            <Link
              to="/products"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              View all products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  )
}

export default NewArrivals
