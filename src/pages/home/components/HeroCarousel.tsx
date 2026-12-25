import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react"

import type { HomeSection } from "../api/cms.home"

type HeroCarouselProps = {
  slides: HomeSection["items"]
}

type HeroSlide = {
  key: string
  eyebrow: string
  title?: string
  description?: string
  imageUrl?: string
  primaryCta: { label: string; to: string }
  secondaryCta?: { label: string; to: string }
}

const AUTOPLAY_MS = 6500

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "Secure checkout" },
  { icon: Truck, label: "Nationwide delivery" },
  { icon: BadgeCheck, label: "Genuine products" },
]

const buildSlides = (items: HomeSection["items"]): HeroSlide[] => {
  return items.map((item, index) => {
    const productId = item.content.productId

    return {
      key: `${productId ?? "slide"}-${index}`,
      eyebrow: "Featured collection",
      title: item.content.title?.trim() || undefined,
      description: item.content.description?.trim() || undefined,
      imageUrl: item.content.imageUrl,
      primaryCta: productId
        ? { label: "View product", to: `/products/${productId}` }
        : { label: "Shop the collection", to: "/products" },
      secondaryCta: productId
        ? { label: "Shop all products", to: "/products" }
        : { label: "Browse categories", to: "/products" },
    }
  })
}

const transition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }

export function HeroCarousel({ slides: items }: HeroCarouselProps) {
  const slides = useMemo(() => buildSlides(items), [items])
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const activeIndex = slides.length > 0 ? current % slides.length : 0
  const activeSlide = slides[activeIndex]

  const goTo = useCallback(
    (index: number) =>
      setCurrent(((index % slides.length) + slides.length) % slides.length),
    [slides.length]
  )

  useEffect(() => {
    if (slides.length < 2 || isPaused) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, AUTOPLAY_MS)

    return () => clearInterval(timer)
  }, [slides.length, isPaused])

  if (!activeSlide) return null

  return (
    <section aria-label="Featured collections" className="pt-4 sm:pt-6">
      <div className="wrap">
        <div
          className="relative isolate overflow-hidden rounded-[1.75rem] bg-ink text-white sm:rounded-[2.25rem]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          {/* Backdrop decoration */}
          <div
            aria-hidden="true"
            className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)] opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-primary/45 blur-[120px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-16 size-[26rem] rounded-full bg-sale/25 blur-[130px]"
          />

          <div className="relative grid min-h-[600px] grid-cols-1 lg:min-h-[640px] lg:grid-cols-[1.04fr_0.96fr]">
            {/* Copy */}
            <div className="flex flex-col justify-center px-6 pt-10 pb-8 sm:px-10 sm:pt-14 lg:px-14 lg:py-16 xl:px-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={transition}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm">
                    {/* <Sparkles
                      className="size-3.5 text-gold"
                      aria-hidden="true"
                    /> */}
                    {activeSlide.eyebrow}
                  </span>

                  {activeSlide.title && (
                    <h1 className="mt-5 max-w-[15ch] text-[2.1rem] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.5rem] xl:text-6xl">
                      {activeSlide.title}
                    </h1>
                  )}

                  {activeSlide.description && (
                    <p className="mt-5 max-w-lg text-[15px] leading-7 text-white/70 sm:text-base">
                      {activeSlide.description}
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      to={activeSlide.primaryCta.to}
                      className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-ink shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/90"
                    >
                      {activeSlide.primaryCta.label}
                      <ArrowRight
                        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>

                    {activeSlide.secondaryCta && (
                      <Link
                        to={activeSlide.secondaryCta.to}
                        className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-6 text-[15px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10"
                      >
                        {activeSlide.secondaryCta.label}
                      </Link>
                    )}
                  </div>

                  <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60">
                    {TRUST_POINTS.map(({ icon: Icon, label }) => (
                      <li key={label} className="flex items-center gap-1.5">
                        <Icon
                          className="size-4 text-white/45"
                          aria-hidden="true"
                        />
                        {label}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Carousel controls */}
              {slides.length > 1 && (
                <div className="mt-9 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex - 1)}
                      aria-label="Previous slide"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex + 1)}
                      aria-label="Next slide"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10"
                    >
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {slides.map((slide, index) => (
                      <button
                        key={slide.key}
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        aria-current={activeIndex === index}
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          activeIndex === index
                            ? "w-8 bg-white"
                            : "w-2.5 bg-white/30 hover:bg-white/60"
                        }`}
                      />
                    ))}
                  </div>

                  <span className="text-xs font-medium tracking-[0.18em] text-white/45 tabular-nums">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                </div>
              )}
            </div>

            {/* Media */}
            <div className="relative flex items-center justify-center px-6 pb-10 sm:px-10 lg:px-10 lg:py-12 lg:pr-14">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`media-${activeIndex}`}
                  initial={{ opacity: 0, scale: 0.94, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ ...transition, duration: 0.65 }}
                  className="relative w-full max-w-[30rem]"
                >
                  {activeSlide.imageUrl ? (
                    <div className="relative mx-auto flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-[1.75rem] border border-white/10 bg-linear-to-br from-white/12 via-white/[0.06] to-transparent p-6 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-10 lg:aspect-[4/3.6]">
                      <div
                        aria-hidden="true"
                        className="bg-dots absolute inset-0 opacity-40"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute top-1/2 left-1/2 size-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-3xl"
                      />
                      <img
                        src={activeSlide.imageUrl}
                        alt={activeSlide.title ?? "Featured collection"}
                        className="relative z-10 max-h-[15rem] w-full animate-ken-burns object-contain drop-shadow-[0_28px_36px_rgba(0,0,0,0.45)] sm:max-h-[19rem] lg:max-h-[21rem]"
                      />
                    </div>
                  ) : (
                    <div className="relative mx-auto flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/5">
                      <Sparkles
                        className="size-24 text-white/20"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  {/* Floating info chips */}
                  <div className="absolute top-4 -left-1 hidden animate-float items-center gap-2.5 rounded-2xl bg-white p-3 pr-4 text-ink shadow-xl shadow-black/20 sm:flex lg:-left-5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Truck className="size-4" aria-hidden="true" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Delivery
                      </span>
                      <span className="block text-[13px] font-bold">
                        Across Myanmar
                      </span>
                    </span>
                  </div>

                  <div
                    className="absolute -right-1 bottom-5 hidden animate-float items-center gap-2.5 rounded-2xl bg-white p-3 pr-4 text-ink shadow-xl shadow-black/20 sm:flex lg:-right-3"
                    style={{ animationDelay: "1.4s" }}
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl bg-sale/10 text-sale">
                      <ShieldCheck className="size-4" aria-hidden="true" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Secure checkout
                      </span>
                      <span className="block text-[13px] font-bold">
                        KBZPay · WavePay
                      </span>
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroCarousel
