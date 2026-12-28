import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CpuAi,
  ShieldCheck,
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
          className="relative isolate overflow-hidden rounded-[1.75rem] border border-[#eadfd2] bg-[#f8f3eb] text-ink shadow-[0_24px_70px_-42px_rgba(71,45,24,0.35)] sm:rounded-[2.25rem]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-44 -right-36 size-[34rem] rounded-full bg-[#ead7c2]/70 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-52 -left-40 size-[30rem] rounded-full bg-white/80 blur-3xl"
          />

          <div className="relative grid min-h-[600px] grid-cols-1 md:min-h-[520px] md:grid-cols-[1fr_0.96fr]">
            <div className="flex flex-col justify-center px-6 pt-10 pb-5 sm:px-10 sm:pt-12 md:px-10 md:py-12 lg:px-14 xl:px-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={transition}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.13em] text-primary uppercase shadow-sm shadow-primary/5">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    {activeSlide.eyebrow}
                  </span>

                  {activeSlide.title && (
                    <h1 className="mt-5 max-w-[13ch] text-[2.35rem] leading-[1.02] font-extrabold tracking-[-0.055em] text-balance sm:text-5xl md:text-[3.15rem] xl:text-6xl">
                      {activeSlide.title}
                    </h1>
                  )}

                  {activeSlide.description && (
                    <p className="mt-5 max-w-md text-[15px] leading-7 text-ink/65 sm:text-base">
                      {activeSlide.description}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to={activeSlide.primaryCta.to}
                      className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white shadow-lg shadow-ink/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
                        className="inline-flex h-12 items-center justify-center rounded-full border border-ink/15 bg-white/45 px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-white/80"
                      >
                        {activeSlide.secondaryCta.label}
                      </Link>
                    )}
                  </div>

                  <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-ink/60">
                    {TRUST_POINTS.map(({ icon: Icon, label }) => (
                      <li key={label} className="flex items-center gap-1.5">
                        <Icon
                          className="size-4 text-primary/75"
                          aria-hidden="true"
                        />
                        {label}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {slides.length > 1 && (
                <div className="mt-7 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex - 1)}
                    aria-label="Previous slide"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-ink/15 bg-white/65 text-ink transition-colors hover:border-ink/30 hover:bg-white"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex + 1)}
                    aria-label="Next slide"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-ink/15 bg-white/65 text-ink transition-colors hover:border-ink/30 hover:bg-white"
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>

                  <div className="ml-1 flex items-center gap-1.5">
                    {slides.map((slide, index) => (
                      <button
                        key={slide.key}
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        aria-current={activeIndex === index}
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          activeIndex === index
                            ? "w-8 bg-primary"
                            : "w-2.5 bg-ink/20 hover:bg-ink/40"
                        }`}
                      />
                    ))}
                  </div>

                  <span className="ml-auto text-[11px] font-semibold tracking-[0.16em] text-ink/45 tabular-nums">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                </div>
              )}
            </div>

            <div className="relative flex min-h-[280px] items-center justify-center px-6 pb-9 sm:px-10 md:min-h-0 md:py-10 md:pr-8 lg:pr-12">
              <div
                aria-hidden="true"
                className="absolute inset-y-5 right-2 left-2 rounded-[1.5rem] bg-[#f0e6da]/80 sm:right-6 sm:left-6 md:inset-y-8 md:right-8 md:left-4 md:rounded-[2rem]"
              />
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 aspect-square w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/75"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={`media-${activeIndex}`}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -8 }}
                  transition={{ ...transition, duration: 0.6 }}
                  className="relative flex aspect-[5/4] w-full max-w-[30rem] items-center justify-center"
                >
                  {activeSlide.imageUrl ? (
                    <img
                      src={activeSlide.imageUrl}
                      alt={activeSlide.title ?? "Featured collection"}
                      className="relative z-10 max-h-[15rem] w-full object-contain drop-shadow-[0_24px_24px_rgba(65,44,27,0.18)] sm:max-h-[18rem] md:max-h-[21rem]"
                    />
                  ) : (
                    <CpuAi
                      className="relative z-10 size-24 text-primary/25"
                      aria-hidden="true"
                    />
                  )}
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
