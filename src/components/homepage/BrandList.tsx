import { getBrands, type getBrandProps } from "@/api/brand"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card"
import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"
import { Link } from "react-router-dom"
import { useState } from "react"
import Typewriter from "../TypeWriter"

const BrandLogo = ({ brand }: { brand: getBrandProps }) => {
  const [imageFailed, setImageFailed] = useState(false)
  const initials = brand.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

  if (!brand.imageUrl || imageFailed) {
    return (
      <div className="flex h-52 w-full items-center justify-center rounded-xl bg-linear-to-br from-primary/10 via-background to-primary/5">
        <span className="flex size-24 items-center justify-center rounded-full bg-primary/10 text-3xl font-bold text-primary">
          {initials}
        </span>
      </div>
    )
  }

  return (
    <div className="relative h-52 w-full overflow-hidden rounded-xl bg-white/70 p-5">
      <img
        src={brand.imageUrl}
        alt={`${brand.name} logo`}
        loading="lazy"
        onError={() => setImageFailed(true)}
        className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-110"
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/10 via-transparent to-white/10 opacity-70 transition-opacity duration-300 group-hover:opacity-40" />
    </div>
  )
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const BrandList = () => {
  const brands = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await getBrands()
      return response.data
    },
  })

  if (brands.isError) {
    return (
      <section className="mt-16" aria-label="Shop by Brand">
        <p role="alert" className="text-center text-destructive">
          Brands could not be loaded.
        </p>
        <button
          type="button"
          onClick={() => void brands.refetch()}
          className="mx-auto mt-2 block text-sm text-primary underline"
        >
          Try again
        </button>
      </section>
    )
  }

  const brandItems = brands.data?.items.slice(0, 8) ?? []

  return (
    <section className="relative mt-16" aria-label="Shop by Brand">
      <div className="pointer-events-none absolute -top-10 right-10 -z-10 size-48 rounded-full bg-primary/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="mb-8 flex items-center justify-between px-2"
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
            Shop by Brand
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Discover products from your favorite brands
          </p>
        </div>
        <Link
          to="/products"
          className="rounded-full border border-border/70 bg-card/70 px-5 py-2 text-sm font-medium text-primary shadow-sm backdrop-blur-xl transition-all hover:bg-primary/10 hover:shadow-md"
        >
          See All
        </Link>
      </motion.div>

      {brands.isPending ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/50 bg-white/30 p-3 shadow-lg"
            >
              <Skeleton className="h-52 w-full rounded-xl" />
              <Skeleton className="mx-2 my-4 h-5 w-2/3" />
            </div>
          ))}
        </div>
      ) : brandItems.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        >
          {brandItems.map((brand) => (
            <motion.div
              key={brand.id}
              variants={cardVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <Link
                to={`/products?brandId=${encodeURIComponent(brand.id)}`}
                aria-label={`Shop by Brand: ${brand.name}`}
                className="block h-full"
              >
                <Card className="group relative h-full overflow-hidden rounded-2xl border border-white/50 bg-white/30 py-0 shadow-lg shadow-black/5 backdrop-blur-xl transition-shadow duration-300 hover:border-white/80 hover:shadow-xl hover:shadow-primary/10">
                  <CardContent className="relative overflow-hidden p-3 pb-0">
                    <BrandLogo brand={brand} />
                  </CardContent>
                  <CardFooter className="flex items-center justify-between px-5 py-4">
                    <CardTitle className="line-clamp-1 text-base font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                      <Typewriter text={brand.name} speed={150} />
                    </CardTitle>
                    <motion.span
                      className="text-xl text-primary"
                      initial={{ x: 0 }}
                      whileHover={{ x: 5 }}
                      aria-hidden="true"
                    >
                      &rarr;
                    </motion.span>
                  </CardFooter>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      ) : null}
    </section>
  )
}

export default BrandList