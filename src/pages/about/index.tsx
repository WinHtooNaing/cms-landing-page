import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  Headphones,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Users,
  Zap,
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { ABOUT_SECTION_KEYS } from "@/lib/cms-key"
import { getAboutSection } from "./api/cms.about"

const coreValueIcons = [ShieldCheck, Heart, Lightbulb, Users]
const whyChooseUsIcons = [Headphones, Truck, Heart, ShieldCheck]

const AboutSkeleton = () => (
  <div className="wrap pt-8 pb-12" aria-label="Loading about page">
    <div className="max-w-3xl space-y-5">
      <Skeleton className="h-7 w-36 rounded-full" />
      <Skeleton className="h-14 w-full max-w-2xl rounded-2xl" />
      <Skeleton className="h-5 w-full max-w-xl rounded-full" />
      <Skeleton className="h-5 w-3/4 max-w-lg rounded-full" />
    </div>
    <div className="mt-12 grid gap-8 lg:grid-cols-2">
      <Skeleton className="h-80 rounded-[1.75rem]" />
      <div className="space-y-4 py-2">
        <Skeleton className="h-4 w-28 rounded-full" />
        <Skeleton className="h-10 w-4/5 rounded-xl" />
        <Skeleton className="h-5 w-full rounded-full" />
        <Skeleton className="h-5 w-full rounded-full" />
        <Skeleton className="h-5 w-2/3 rounded-full" />
      </div>
    </div>
  </div>
)

const Aboutpage = () => {
  const { data: sections = [], isPending } = useQuery({
    queryKey: ["about"],
    queryFn: async () => {
      const response = await getAboutSection()
      return response.data.sections
    },
  })

  if (isPending) return <AboutSkeleton />

  const introduction = sections.find(
    ({ key }) => key === ABOUT_SECTION_KEYS.INTRODUCTION
  )
  const whoWeAre = sections.find(
    ({ key }) => key === ABOUT_SECTION_KEYS.WHO_WE_ARE
  )
  const coreValues = sections.find(
    ({ key }) => key === ABOUT_SECTION_KEYS.CORE_VALUES
  )
  const missionVision = sections.find(
    ({ key }) => key === ABOUT_SECTION_KEYS.MISSION_VISION
  )
  const whyChooseUs = sections.find(
    ({ key }) => key === ABOUT_SECTION_KEYS.WHY_CHOOSE_US
  )

  const missionItems = missionVision?.items ?? []
  const missionIcons = [Target, Eye]

  return (
    <div className="pb-4">
      {/* Intro */}
      <section className="wrap pt-8 sm:pt-12">
        <div className="relative isolate animate-rise overflow-hidden rounded-[1.75rem] bg-paper px-6 py-10 sm:rounded-[2.25rem] sm:px-10 sm:py-14 lg:px-16">
          <div
            aria-hidden="true"
            className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top_right,black_10%,transparent_70%)] opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 -z-10 size-96 rounded-full bg-primary/10 blur-[110px]"
          />

          <div className="max-w-3xl">
            <span className="eyebrow">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {introduction?.content.badge || "About "}
            </span>

            <h1 className="mt-4 text-[2.1rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.4rem]">
              {introduction?.content.heading || "Technology That"}
              <span className="block text-primary">
                {introduction?.content.highlightedHeading ||
                  "Moves You Forward"}
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted-foreground sm:text-base">
              {introduction?.content.description ||
                "Discover technology designed to make everyday life easier, more productive, and more connected. At Tech Haven, we bring carefully selected products and helpful service together in one place."}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
              >
                Browse products
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-[15px] font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Who we are */}
      <section className="wrap mt-16 sm:mt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative animate-fade-in">
            <div className="relative isolate flex min-h-80 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-ink p-7 text-white sm:min-h-[26rem] sm:p-10">
              <div
                aria-hidden="true"
                className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)] opacity-40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -bottom-20 size-72 rounded-full bg-primary/40 blur-[90px]"
              />

              <span className="relative inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80">
                <ShieldCheck
                  className="size-3.5 text-gold"
                  aria-hidden="true"
                />
                Our commitment
              </span>

              <div className="relative my-8">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-white/10 text-gold backdrop-blur-sm">
                  <Zap className="size-8" aria-hidden="true" />
                </div>
                <p className="mt-6 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  Tech Haven
                </p>
                <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-white/65">
                  Discover technology. Find your possibilities.
                </p>
              </div>

              <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/55">
                <span>Quality</span>
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-white/25"
                />
                <span>Trust</span>
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-white/25"
                />
                <span>Innovation</span>
              </div>
            </div>
          </div>

          <div className="animate-rise" style={{ animationDelay: "80ms" }}>
            <p className="eyebrow">{whoWeAre?.content.badge || "Who we are"}</p>
            <h2 className="mt-3 text-[1.85rem] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
              {whoWeAre?.content.heading || "Your Trusted"}
              <span className="block text-primary">
                {whoWeAre?.content.highlightedHeading || "Technology Partner"}
              </span>
            </h2>

            <p className="mt-5 text-[15px] leading-7 text-muted-foreground">
              {whoWeAre?.content.description ||
                "Tech Haven is an online destination for practical, reliable technology. Our customers explore products that suit their needs and make confident purchasing decisions."}
            </p>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              {whoWeAre?.content.secondaryDescription ||
                "Our team focuses on product quality, clear information, and responsive customer support throughout the shopping experience."}
            </p>

            {(whoWeAre?.items?.length ?? 0) > 0 && (
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {whoWeAre?.items.map((item) => (
                  <li
                    key={item.content.title}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground/85"
                  >
                    <CheckCircle2
                      className="size-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    {item.content.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      {missionItems.length > 0 && (
        <section className="wrap mt-16 sm:mt-24">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <p className="eyebrow">Our purpose</p>
            <h2 className="mt-2.5 text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
              Our mission &amp; vision
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Everything we do is guided by our commitment to making technology
              easier to discover and understand.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {missionItems.map((item, index) => {
              const Icon = missionIcons[index] ?? Target
              return (
                <article
                  key={item.content.title}
                  className="surface-card animate-rise p-7 sm:p-9"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <span className="flex size-13 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">
                    {item.content.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
                    {item.content.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Core values */}
      {(coreValues?.items?.length ?? 0) > 0 && (
        <section className="mt-16 border-y border-border bg-muted/50 py-16 sm:mt-24 sm:py-20">
          <div className="wrap">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="eyebrow justify-center">What we believe</p>
              <h2 className="mt-2.5 text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.025em] sm:text-4xl">
                Our core values
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                The principles that guide how we serve our customers and develop
                our platform.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {coreValues?.items.map((value, index) => {
                const Icon = coreValueIcons[index] ?? ShieldCheck
                return (
                  <article
                    key={value.content.title}
                    className="surface-card animate-rise p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_24px_44px_-32px_rgba(52,36,24,0.4)]"
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-gold">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-bold tracking-tight">
                      {value.content.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                      {value.content.description}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Why choose us */}
      {(whyChooseUs?.items?.length ?? 0) > 0 && (
        <section className="wrap mt-16 sm:mt-24">
          <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-ink px-6 py-12 text-white sm:rounded-[2.25rem] sm:px-10 sm:py-16">
            <div
              aria-hidden="true"
              className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_bottom_left,black,transparent_75%)] opacity-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-0 -z-10 size-80 rounded-full bg-primary/45 blur-[100px]"
            />

            <div className="mb-10 max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" />
                The Tech Haven difference
              </p>
              <h2 className="mt-3 text-[1.85rem] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
                Why choose us?
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-white/65">
                We focus on the details that help make your technology shopping
                experience more convenient.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {whyChooseUs?.items.map((benefit, index) => {
                const Icon = whyChooseUsIcons[index] ?? ShieldCheck
                return (
                  <div
                    key={benefit.content.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-6"
                  >
                    <span className="flex size-12 items-center justify-center rounded-xl bg-white/10 text-gold">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-base font-bold">
                      {benefit.content.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/60">
                      {benefit.content.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="wrap mt-16 sm:mt-20">
        <div className="surface-card flex flex-col items-center gap-6 p-8 text-center sm:p-12">
          <span className="eyebrow">Ready when you are</span>
          <h2 className="max-w-2xl text-[1.75rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
            Let's find your next favourite tech.
          </h2>
          <p className="max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Explore our product collection or contact our team if you need help
            finding the right technology for your needs.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary/90"
            >
              Browse products
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-[15px] font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Aboutpage
