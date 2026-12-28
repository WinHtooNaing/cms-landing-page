import { useState, type ReactNode } from "react"
import { Check, ChevronDown, Tag } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { getBrandProps } from "@/pages/home/api/brand"
import type { getCategoryProps } from "../api/categories"

type ProductFiltersProps = {
  categories: getCategoryProps[]
  brands: getBrandProps[]
  categoryId?: string
  brandId?: string
  hasDiscount: boolean
  onSelectCategory: (id: string | null) => void
  onSelectBrand: (id: string | null) => void
  onToggleDiscount: (checked: boolean) => void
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

type FilterDropdownProps = {
  label: string
  selectedLabel?: string
  active: boolean
  children: ReactNode
}

const FilterDropdown = ({
  label,
  selectedLabel,
  active,
  children,
}: FilterDropdownProps) => (
  <Popover>
    <PopoverTrigger
      render={
        <button
          type="button"
          aria-label={`${label}${selectedLabel ? `: ${selectedLabel}` : ""}`}
          className={cn(
            "inline-flex h-10 max-w-full items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
            active
              ? "border-primary/30 bg-primary/8 text-primary"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
          )}
        >
          <span className="shrink-0">{label}</span>
          {selectedLabel && (
            <span className="max-w-28 truncate text-xs font-medium">
              {selectedLabel}
            </span>
          )}
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </button>
      }
    />
    <PopoverContent
      align="start"
      sideOffset={8}
      className="w-[min(90vw,280px)] rounded-2xl border border-border bg-card p-2 shadow-xl"
    >
      {children}
    </PopoverContent>
  </Popover>
)

const ProductFilters = ({
  categories,
  brands,
  categoryId,
  brandId,
  hasDiscount,
  onSelectCategory,
  onSelectBrand,
  onToggleDiscount,
}: ProductFiltersProps) => {
  const [showAllCategories, setShowAllCategories] = useState(false)
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 8)
  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryId
  )
  const selectedBrand = brands.find((brand) => String(brand.id) === brandId)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterDropdown
        label="Category"
        selectedLabel={selectedCategory?.name}
        active={Boolean(categoryId)}
      >
        <div className="mb-1 border-b border-border px-3 py-2">
          <p className="text-xs font-semibold text-muted-foreground">
            Choose a category
          </p>
        </div>
        <div className="no-scrollbar max-h-[min(60dvh,360px)] space-y-1 overflow-y-auto">
          <div className="space-y-1">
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
        </div>
      </FilterDropdown>

      {brands.length > 0 && (
        <FilterDropdown
          label="Brand"
          selectedLabel={selectedBrand?.name}
          active={Boolean(brandId)}
        >
          <div className="mb-1 border-b border-border px-3 py-2">
            <p className="text-xs font-semibold text-muted-foreground">
              Choose a brand
            </p>
          </div>
          <div className="no-scrollbar max-h-[min(60dvh,360px)] space-y-1 overflow-y-auto">
            <div className="space-y-1">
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
          </div>
        </FilterDropdown>
      )}

      <button
        type="button"
        aria-pressed={hasDiscount}
        onClick={() => onToggleDiscount(!hasDiscount)}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
          hasDiscount
            ? "border-sale/30 bg-sale/10 text-sale"
            : "border-border bg-card text-foreground hover:border-sale/40 hover:text-sale"
        )}
      >
        <Tag className="size-4" aria-hidden="true" />
        {hasDiscount ? "On sale" : "Discount"}
        {hasDiscount && (
          <Check className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}

export default ProductFilters
