import { BadgeCheck, ShieldCheck, Sparkles, Truck } from "lucide-react"
import { useUiStore } from "@/store/ui-store"

const benefits = [
  {
    icon: Truck,
    title: "Nationwide delivery",
    description: "Delivered to your door, anywhere in Myanmar.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    description: "Check out safely with KBZPay or WavePay.",
  },
  {
    icon: BadgeCheck,
    title: "Genuine products",
    description: "Sourced from trusted brands, every time.",
  },
]

const BenefitsStrip = () => {
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen)

  return (
    <section aria-label="Why shop with Tech Haven" className="wrap mt-6">
      <div className="grid grid-cols-1 gap-1 overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex items-center gap-3.5 bg-card p-4 sm:p-5"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          className="group flex items-center gap-3.5 bg-card p-4 text-left transition-colors hover:bg-primary/[0.04] sm:p-5"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-gold">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              AI shopping assistant
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
                New
              </span>
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              Personal help finding the right product.
            </span>
          </span>
        </button>
      </div>
    </section>
  )
}

export default BenefitsStrip
