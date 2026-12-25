import { useState } from "react"
import { Check, ChevronDown, RotateCcw } from "lucide-react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { getBrandProps } from "@/pages/home/api/brand"
import type { getCategoryProps } from "../api/categories"

type ProductFiltersProps = {
  /** Ensures checkbox ids stay unique when the panel is rendered twice. */
  idPrefix: string
  categories: getCategoryProps[]
  brands: getBrandProps[]
  categoryId?: string
  brandId?: string
  hasDiscount: boolean
  activeCount: number
  onSelectCategory: (id: string | null) => void
  onSelectBrand: (id: string | null) => void
  onToggleDiscount: (checked: boolean) => void
  onClear: () => void
}

type OptionButtonProps = {
  active: boolean
  label: string
  onClick: () => void
}

const OptionButton = ({ active, label, onClick }: OptionButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
      active
        ? "bg-primary/8 font-semibold text-primary"
        : "text-foreground/75 hover:bg-muted hover:text-foreground"
    )}
  >
    <span className="truncate">{label}</span>
    {active && <Check className="size-4 shrink-0" aria-hidden="true" />}
  </button>
)

type FilterSectionProps = {
  id: string
  title: string
  summary?: string
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}

const FilterSection = ({
  id,
  title,
  summary,
  expanded,
  onToggle,
  children,
}: FilterSectionProps) => (
  <section className="border-b border-border last:border-b-0">
    <h3>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left"
      >
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <span className="flex min-w-0 items-center gap-2">
          {summary && (
            <span className="max-w-40 truncate text-xs font-medium text-primary">
              {summary}
            </span>
          )}
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180"
            )}
            aria-hidden="true"
          />
        </span>
      </button>
    </h3>
    <div id={id} hidden={!expanded} className="px-1 pb-3">
      {children}
    </div>
  </section>
)

const ProductFilters = ({
  idPrefix,
  categories,
  brands,
  categoryId,
  brandId,
  hasDiscount,
  activeCount,
  onSelectCategory,
  onSelectBrand,
  onToggleDiscount,
  onClear,
}: ProductFiltersProps) => {
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    brand: false,
    discount: false,
  })
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 8)
  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryId
  )
  const selectedBrand = brands.find((brand) => String(brand.id) === brandId)

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((current) => ({
      ...current,
      [section]: !current[section],
    }))
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-bold tracking-tight">
            Filters
          </h2>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/75"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Clear all
          </button>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-border">
        <FilterSection
          id={`${idPrefix}-category`}
          title="Category"
          summary={selectedCategory?.name}
          expanded={expandedSections.category}
          onToggle={() => toggleSection("category")}
        >
          <div className="space-y-1 pt-1">
            <OptionButton
              active={!categoryId}
              label="All categories"
              onClick={() => onSelectCategory(null)}
            />
            {visibleCategories.map((category) => (
              <OptionButton
                key={category.id}
                active={categoryId === String(category.id)}
                label={category.name}
                onClick={() =>
                  onSelectCategory(
                    categoryId === String(category.id)
                      ? null
                      : String(category.id)
                  )
                }
              />
            ))}

            {categories.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((show) => !show)}
                aria-expanded={showAllCategories}
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/75"
              >
                {showAllCategories
                  ? "Show fewer"
                  : `Show all ${categories.length}`}
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform",
                    showAllCategories && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </FilterSection>

        {brands.length > 0 && (
          <FilterSection
            id={`${idPrefix}-brand`}
            title="Brand"
            summary={selectedBrand?.name}
            expanded={expandedSections.brand}
            onToggle={() => toggleSection("brand")}
          >
            <div className="no-scrollbar max-h-56 space-y-1 overflow-y-auto pt-1">
              <OptionButton
                active={!brandId}
                label="All brands"
                onClick={() => onSelectBrand(null)}
              />
              {brands.map((brand) => (
                <OptionButton
                  key={brand.id}
                  active={brandId === String(brand.id)}
                  label={brand.name}
                  onClick={() =>
                    onSelectBrand(
                      brandId === String(brand.id) ? null : String(brand.id)
                    )
                  }
                />
              ))}
            </div>
          </FilterSection>
        )}

        <FilterSection
          id={`${idPrefix}-discount`}
          title="Discount"
          summary={hasDiscount ? "On sale" : undefined}
          expanded={expandedSections.discount}
          onToggle={() => toggleSection("discount")}
        >
          <div className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors hover:border-primary/30">
            <Checkbox
              id={`${idPrefix}-discount-checkbox`}
              checked={hasDiscount}
              onCheckedChange={(checked) => onToggleDiscount(checked === true)}
            />
            <Label
              htmlFor={`${idPrefix}-discount-checkbox`}
              className="flex-1 cursor-pointer text-sm font-medium text-foreground/85"
            >
              Discounted only
            </Label>
            <span className="rounded-full bg-sale/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-sale uppercase">
              Sale
            </span>
          </div>
        </FilterSection>
      </div>
    </div>
  )
}

export default ProductFilters
