import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"

import { getBrands, type getBrandProps } from "../api/brand"
import SectionHeader from "./SectionHeader"

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

const BrandTile = ({ brand }: { brand: getBrandProps }) => {
  const [imageFailed, setImageFailed] = useState(false)
  const showLogo = Boolean(brand.imageUrl) && !imageFailed

  return (
    <Link
      to={`/products?brandId=${brand.id}`}
      title={`Shop ${brand.name}`}
      className="group flex h-24 flex-col items-center justify-center gap-2.5 rounded-2xl border border-border bg-card px-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_32px_-26px_rgba(52,36,24,0.45)]"
    >
      {showLogo ? (
        <img
          src={brand.imageUrl}
          alt={`${brand.name} logo`}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-9 max-w-[80%] object-contain opacity-70 grayscale transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0"
        />
      ) : (
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/8 text-sm font-bold text-primary">
          {getInitials(brand.name)}
        </span>
      )}
      <span className="max-w-full truncate text-xs font-semibold text-muted-foreground transition-colors group-hover:text-primary">
        {brand.name}
      </span>
    </Link>
  )
}

const BrandStrip = () => {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => (await getBrands()).data,
  })

  const brandItems = (data?.items ?? []).slice(0, 12)

  return (
    <section className="wrap mt-20" aria-labelledby="home-brands-title">
      <SectionHeader
        id="home-brands-title"
        eyebrow="Brands we carry"
        title="Trusted names, curated picks"
        description="Shop official favourites from the brands you already know and love."
        action={{ label: "Explore products", to: "/products" }}
      />

      {isError ? (
        <div className="surface-card flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Brands could not be loaded right now.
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 12 }, (_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : brandItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brandItems.map((brand) => (
            <BrandTile key={brand.id} brand={brand} />
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default BrandStrip
