import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"

type SectionHeaderProps = {
  id?: string
  eyebrow: string
  title: string
  description?: string
  action?: { label: string; to: string }
}

const SectionHeader = ({
  id,
  eyebrow,
  title,
  description,
  action,
}: SectionHeaderProps) => (
  <header className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2
        id={id}
        className="mt-2.5 text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>

    {action && (
      <Link
        to={action.to}
        className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        {action.label}
        <ArrowRight
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    )}
  </header>
)

export default SectionHeader
