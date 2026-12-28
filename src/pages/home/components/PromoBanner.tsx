import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CpuAi, Tag } from "lucide-react"

import { getAllProducts } from "@/pages/products/api/products"
import { getDiscountPercent } from "@/lib/format"
import { useUiStore } from "@/store/ui-store"

const PromoBanner = () => {
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen)

  const { data } = useQuery({
    queryKey: ["home-discounted-products"],
    queryFn: async () =>
      (
        await getAllProducts(
          1,
          24,
          "desc",
          undefined,
          undefined,
          undefined,
          true
        )
      ).data,
  })

  const discounted = data?.items ?? []
  const maxDiscount = discounted.reduce(
    (best, product) => Math.max(best, getDiscountPercent(product)),
    0
  )

  return (
    <section className="wrap mt-20" aria-label="Offers and shopping assistant">
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Sale banner */}
        <div className="relative isolate flex min-h-[280px] flex-col justify-between gap-8 overflow-hidden rounded-[1.75rem] bg-ink p-7 text-white sm:p-10">
          <div
            aria-hidden="true"
            className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_75%)] opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 size-80 rounded-full bg-sale/35 blur-[100px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-4 font-display text-[12rem] leading-none font-extrabold text-white/[0.06] select-none sm:text-[15rem]"
          >
            %
          </span>

          <div className="relative max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85">
              <Tag className="size-3.5 text-sale" aria-hidden="true" />
              Limited-time offers
            </span>
            <h2 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[2.5rem]">
              {maxDiscount > 0 ? (
                <>
                  Up to <span className="text-sale">{maxDiscount}% off</span>{" "}
                  selected favourites
                </>
              ) : (
                "Season sale on selected favourites"
              )}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-white/65 sm:text-[15px]">
              {discounted.length > 0
                ? `${discounted.length}+ deals across tech, fashion, beauty and home. Grab them before they're gone.`
                : "Fresh markdowns across tech, fashion, beauty and home — grab them before they're gone."}
            </p>
          </div>

          <Link
            to="/products?hasDiscount=true"
            className="group relative inline-flex h-12 w-fit items-center gap-2 rounded-full bg-sale px-6 text-[15px] font-semibold text-sale-foreground shadow-lg shadow-sale/25 transition-all hover:-translate-y-0.5 hover:bg-sale/90"
          >
            Shop discounted
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* AI assistant banner */}
        <div className="surface-card relative isolate flex min-h-[280px] flex-col justify-between gap-8 overflow-hidden p-7 sm:p-9">
          <div
            aria-hidden="true"
            className="bg-dots pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom_left,black,transparent_70%)] opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 -z-10 size-56 rounded-full bg-primary/10 blur-3xl"
          />

          <div className="relative max-w-sm">
            <span className="eyebrow">
              <CpuAi className="size-3.5" aria-hidden="true" />
              Shopping made personal
            </span>
            <h2 className="mt-4 text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.025em] sm:text-[2rem]">
              Not sure what to buy? Ask our AI assistant.
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-[15px]">
              Tell it what you need, your budget or who it's for — and get
              tailored picks straight from our catalogue.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="group relative inline-flex h-12 w-fit items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white shadow-sm shadow-ink/20 transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
          >
            <CpuAi className="size-4 text-gold" aria-hidden="true" />
            Ask the assistant
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  )
}

export default PromoBanner
