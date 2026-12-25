import { useMemo, useRef, useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react"

import ProductCard from "@/components/products/ProductCard"
import ProductSkeleton from "@/components/skeleton/ProductSkeleton"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { getBrands } from "@/pages/home/api/brand"
import { getCategories } from "./api/categories"
import { getAllProducts } from "./api/products"
import ProductFilters from "./components/ProductFilters"

const PAGE_SIZES = [12, 18, 24]

/** Compact page window with ellipses for large catalogues. */
const getPageItems = (page: number, totalPages: number) => {
  const items: (number | "start-ellipsis" | "end-ellipsis")[] = []
  if (totalPages <= 7) {
    for (let index = 1; index <= totalPages; index += 1) items.push(index)
    return items
  }

  items.push(1)
  const start = Math.max(2, Math.min(page - 1, totalPages - 3))
  const end = Math.min(totalPages - 1, Math.max(page + 1, 4))
  if (start > 2) items.push("start-ellipsis")
  for (let index = start; index <= end; index += 1) items.push(index)
  if (end < totalPages - 1) items.push("end-ellipsis")
  items.push(totalPages)
  return items
}

const Productspage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)
  const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  const requestedPage = Number(searchParams.get("page"))
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const requestedLimit = Number(searchParams.get("limit"))
  const limit = PAGE_SIZES.includes(requestedLimit) ? requestedLimit : 12
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc"
  const requestedCategoryId = searchParams.get("categoryId")
  const categoryId = requestedCategoryId || undefined
  const requestedBrandId = searchParams.get("brandId")
  const brandId = requestedBrandId || undefined
  const search = searchParams.get("search")?.trim() ?? ""
  const hasDiscount = searchParams.get("hasDiscount") === "true"

  const updateSearchParams = (
    updates: Record<string, string | null>,
    { scrollToResults = false }: { scrollToResults?: boolean } = {}
  ) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          nextParams.delete(key)
        } else {
          nextParams.set(key, value)
        }
      })
      return nextParams
    })

    if (scrollToResults) {
      requestAnimationFrame(() => {
        resultsTopRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      })
    }
  }

  const products = useQuery({
    queryKey: [
      "products",
      page,
      limit,
      sortOrder,
      categoryId,
      brandId,
      search,
      hasDiscount,
    ],
    queryFn: async () => {
      const response = await getAllProducts(
        page,
        limit,
        sortOrder,
        categoryId,
        search || undefined,
        brandId,
        hasDiscount
      )
      return response.data
    },
  })

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await getCategories()).data,
  })

  const brands = useQuery({
    queryKey: ["brands"],
    queryFn: async () => (await getBrands()).data,
  })

  const categoryItems = useMemo(
    () => categories.data ?? [],
    [categories.data]
  )
  const brandItems = useMemo(() => brands.data?.items ?? [], [brands.data])

  const selectedCategory = categoryItems.find(
    (category) => String(category.id) === categoryId
  )
  const selectedBrand = brandItems.find((brand) => String(brand.id) === brandId)

  const activeFilterCount = [
    Boolean(categoryId),
    Boolean(brandId),
    hasDiscount,
  ].filter(Boolean).length
  const hasAnyActiveFilter = activeFilterCount > 0 || Boolean(search)

  const resetFilters = () => {
    updateSearchParams(
      {
        categoryId: null,
        brandId: null,
        search: null,
        hasDiscount: null,
        page: "1",
      },
      { scrollToResults: true }
    )
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateSearchParams(
      {
        search: String(formData.get("search") ?? "").trim() || null,
        page: "1",
      },
      { scrollToResults: true }
    )
  }

  const heading = search
    ? `Results for “${search}”`
    : selectedCategory
      ? selectedCategory.name
      : selectedBrand
        ? selectedBrand.name
        : hasDiscount
          ? "Deals & discounts"
          : "All products"

  const subheading = search
    ? "Products matching your search across our entire catalogue."
    : selectedCategory?.description ||
      selectedBrand?.description ||
      (hasDiscount
        ? "Every product currently on offer, all in one place."
        : "Browse the full catalogue — thoughtfully curated for quality, value and style.")

  const total = products.data?.pagination.total ?? 0
  const items = products.data?.items ?? []
  const totalPages = products.data?.pagination.totalPages ?? 1
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1
  const rangeEnd = (page - 1) * limit + items.length

  const paginationItems = getPageItems(page, totalPages)

  const filterPanelProps = {
    categories: categoryItems,
    brands: brandItems,
    categoryId,
    brandId,
    hasDiscount,
    activeCount: activeFilterCount,
    // Filters update results live without scrolling, so the filter panel
    // stays in view while several options are combined.
    onSelectCategory: (id: string | null) =>
      updateSearchParams({ categoryId: id, page: "1" }),
    onSelectBrand: (id: string | null) =>
      updateSearchParams({ brandId: id, page: "1" }),
    onToggleDiscount: (checked: boolean) =>
      updateSearchParams({ hasDiscount: checked ? "true" : null, page: "1" }),
    onClear: resetFilters,
  }

  const activeChips: {
    key: string
    label: string
    clear: Record<string, string | null>
  }[] = [
    ...(search
      ? [{ key: "search", label: `Search: “${search}”`, clear: { search: null } }]
      : []),
    ...(categoryId
      ? [
          {
            key: "category",
            label: selectedCategory?.name ?? "Selected category",
            clear: { categoryId: null },
          },
        ]
      : []),
    ...(brandId
      ? [
          {
            key: "brand",
            label: selectedBrand?.name ?? "Selected brand",
            clear: { brandId: null },
          },
        ]
      : []),
    ...(hasDiscount
      ? [{ key: "discount", label: "Discounted only", clear: { hasDiscount: null } }]
      : []),
  ]

  return (
    <>
      {/* Page header */}
      <section className="border-b border-border/70 bg-paper">
        <div className="wrap pt-6 pb-8 sm:pt-8 sm:pb-10">
          <nav
            aria-label="Breadcrumb"
            className="min-h-4 text-xs text-muted-foreground"
          >
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link to="/" className="transition-colors hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                {categoryId || brandId || search || hasDiscount ? (
                  <Link
                    to="/products"
                    className="transition-colors hover:text-primary"
                  >
                    Shop
                  </Link>
                ) : (
                  <span className="font-medium text-foreground">Shop</span>
                )}
              </li>
            </ol>
          </nav>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-h-[150px] max-w-2xl sm:min-h-[164px] lg:min-h-[180px]">
              <p className="eyebrow">The catalogue</p>
              <h1 className="mt-2 line-clamp-2 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-4xl lg:text-[2.6rem]">
                {heading}
              </h1>
              <p className="mt-3 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                {subheading}
              </p>
            </div>

            <form
              key={search}
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex h-12 w-full items-center gap-2 rounded-full border border-border bg-card p-1.5 pl-4 shadow-[0_10px_30px_-24px_rgba(52,36,24,0.4)] transition-colors focus-within:border-primary/50 focus-within:ring-3 focus-within:ring-primary/10 lg:max-w-md"
            >
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                name="search"
                type="search"
                defaultValue={search}
                placeholder="Search products, brands…"
                aria-label="Search products"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              {search && (
                <button
                  type="button"
                  onClick={(event) => {
                    const input = event.currentTarget.form?.elements.namedItem(
                      "search"
                    )
                    if (input instanceof HTMLInputElement) input.value = ""
                    updateSearchParams({ search: null, page: "1" })
                  }}
                  aria-label="Clear search"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
              <Button type="submit" className="h-9 shrink-0 rounded-full px-5">
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="wrap py-8 lg:py-10">
        <div ref={resultsTopRef} className="scroll-mt-28" />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFilterSheetOpen(true)}
              aria-label={`Filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ""}`}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors md:hidden",
                activeFilterCount > 0
                  ? "border-primary/30 bg-primary/8 text-primary"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                  activeFilterCount > 0
                    ? "bg-primary text-primary-foreground"
                    : "invisible"
                )}
              >
                {activeFilterCount || ""}
              </span>
            </button>

            <p
              className="hidden text-sm text-muted-foreground sm:block"
              aria-live="polite"
            >
              {products.isPending ? (
                "Loading products…"
              ) : products.isError ? (
                "Products unavailable"
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold text-foreground">
                    {rangeStart}–{rangeEnd}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-foreground">
                    {total}
                  </span>{" "}
                  {total === 1 ? "product" : "products"}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filters — inline popover beside the sort controls */}
            <Popover
              open={isFilterPopoverOpen}
              onOpenChange={setIsFilterPopoverOpen}
            >
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className={cn(
                      "hidden h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30 md:inline-flex",
                      activeFilterCount > 0
                        ? "border-primary/30 bg-primary/8 text-primary"
                        : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
                    )}
                  >
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Filters
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                        activeFilterCount > 0
                          ? "bg-primary text-primary-foreground"
                          : "invisible"
                      )}
                    >
                      {activeFilterCount || ""}
                    </span>
                  </button>
                }
              />

              <PopoverContent
                align="end"
                sideOffset={10}
                className="w-[340px] overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-xl"
              >
                <div className="flex max-h-[min(70dvh,620px)] flex-col">
                  <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-4">
                    <ProductFilters idPrefix="popover" {...filterPanelProps} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3">
                    <p
                      className="text-xs text-muted-foreground"
                      aria-live="polite"
                    >
                      {products.isFetching
                        ? "Updating results…"
                        : `${total} ${total === 1 ? "product" : "products"} found`}
                    </p>
                    <Button
                      size="sm"
                      className="rounded-full px-5"
                      onClick={() => setIsFilterPopoverOpen(false)}
                    >
                      Done
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
                Sort by
              </span>
                  <Select
                    value={sortOrder}
                    onValueChange={(value) => {
                      if (value) {
                        updateSearchParams(
                          { sortOrder: value, page: "1" },
                          { scrollToResults: true }
                        )
                      }
                    }}
                  >
                    <SelectTrigger
                      aria-label="Sort products"
                      className="h-10 w-[150px] rounded-full border-border bg-card px-4 text-sm font-medium"
                    >
                      <SelectValue>
                        {(value) =>
                          value === "asc" ? "Oldest first" : "Newest first"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent
                      align="end"
                      className="rounded-xl border border-border bg-card p-1 shadow-xl"
                    >
                      <SelectGroup>
                        <SelectItem value="desc" className="rounded-lg py-2">
                          Newest first
                        </SelectItem>
                        <SelectItem value="asc" className="rounded-lg py-2">
                          Oldest first
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <Select
                  value={String(limit)}
                  onValueChange={(value) => {
                    if (value) {
                      updateSearchParams(
                        { limit: value, page: "1" },
                        { scrollToResults: true }
                      )
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label="Products per page"
                    className="hidden h-10 w-[136px] rounded-full border-border bg-card px-4 text-sm font-medium sm:flex"
                  >
                    <SelectValue>
                      {(value) => `${value} per page`}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent
                    align="end"
                    className="rounded-xl border border-border bg-card p-1 shadow-xl"
                  >
                    <SelectGroup>
                      {PAGE_SIZES.map((size) => (
                        <SelectItem
                          key={size}
                          value={String(size)}
                          className="rounded-lg py-2"
                        >
                          {size} per page
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Active:
                </span>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() =>
                      updateSearchParams(
                        { ...chip.clear, page: "1" },
                        { scrollToResults: true }
                      )
                    }
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/15 bg-primary/8 py-1.5 pr-2 pl-3.5 text-xs font-semibold text-primary transition-colors hover:border-primary/30 hover:bg-primary/12"
                  >
                    <span className="truncate">{chip.label}</span>
                    <X className="size-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-1 text-xs font-semibold text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Results */}
            <div className="mt-6">
              {products.isError ? (
                <div
                  role="alert"
                  className="surface-card flex flex-col items-center gap-3 px-6 py-14 text-center"
                >
                  <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <RotateCw className="size-6" aria-hidden="true" />
                  </span>
                  <h2 className="text-lg font-bold">
                    We couldn't load the products
                  </h2>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Something went wrong while fetching the catalogue. Please
                    check your connection and try again.
                  </p>
                  <Button
                    onClick={() => void products.refetch()}
                    className="mt-1 rounded-full px-5"
                  >
                    Try again
                  </Button>
                </div>
              ) : products.isPending ? (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
                  {Array.from({ length: 8 }, (_, index) => (
                    <ProductSkeleton key={index} />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="surface-card flex flex-col items-center gap-4 px-6 py-16 text-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-primary/8 text-primary">
                    <SearchX className="size-7" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight">
                      No products found
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                      We couldn't find anything matching your current search or
                      filters. Try a different keyword or clear your filters to
                      see everything.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    {hasAnyActiveFilter && (
                      <Button onClick={resetFilters} className="rounded-full px-5">
                        Clear all filters
                      </Button>
                    )}
                    <Link
                      to="/products"
                      className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      Browse all products
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
                    {items.map((product, index) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        index={index}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-border pt-6 sm:flex-row">
                    <p className="text-sm text-muted-foreground">
                      Showing{" "}
                      <span className="font-semibold text-foreground">
                        {rangeStart}–{rangeEnd}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-foreground">
                        {total}
                      </span>{" "}
                      {total === 1 ? "product" : "products"}
                    </p>

                    {totalPages > 1 && (
                      <nav
                        aria-label="Pagination"
                        className="flex items-center gap-1.5"
                      >
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() =>
                            updateSearchParams(
                              { page: String(page - 1) },
                              { scrollToResults: true }
                            )
                          }
                          aria-label="Previous page"
                          className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                        >
                          <ChevronLeft className="size-4" aria-hidden="true" />
                        </button>

                        {paginationItems.map((item) =>
                          typeof item === "number" ? (
                            <button
                              key={item}
                              type="button"
                              onClick={() =>
                                updateSearchParams(
                                  { page: String(item) },
                                  { scrollToResults: true }
                                )
                              }
                              aria-label={`Page ${item}`}
                              aria-current={item === page ? "page" : undefined}
                              className={cn(
                                "inline-flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                                item === page
                                  ? "bg-ink text-white"
                                  : "border border-border bg-card text-foreground hover:border-primary hover:text-primary"
                              )}
                            >
                              {item}
                            </button>
                          ) : (
                            <span
                              key={item}
                              aria-hidden="true"
                              className="inline-flex size-8 items-center justify-center text-sm text-muted-foreground"
                            >
                              …
                            </span>
                          )
                        )}

                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() =>
                            updateSearchParams(
                              { page: String(page + 1) },
                              { scrollToResults: true }
                            )
                          }
                          aria-label="Next page"
                          className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                        >
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </button>
                      </nav>
                    )}
                  </div>
                </>
              )}
            </div>
      </section>

      {/* Mobile filters */}
      <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
        <SheetContent
          side="left"
          className="w-[min(88vw,360px)] max-w-none gap-0 border-r border-border bg-card p-0 sm:max-w-none"
        >
          <div className="border-b border-border px-5 py-5 pr-14">
            <p className="eyebrow">Refine</p>
            <SheetTitle className="mt-1 font-display text-xl font-bold tracking-tight">
              Filters
            </SheetTitle>
            <SheetDescription className="mt-0.5 text-sm text-muted-foreground">
              Narrow down the catalogue to find exactly what you need.
            </SheetDescription>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            <ProductFilters idPrefix="mobile" {...filterPanelProps} />
          </div>

          <div className="mt-auto flex items-center gap-3 border-t border-border p-5">
            <Button
              variant="outline"
              className="h-11 flex-1"
              onClick={resetFilters}
              disabled={!hasAnyActiveFilter}
            >
              Clear all
            </Button>
            <Button
              className="h-11 flex-1"
              onClick={() => setIsFilterSheetOpen(false)}
            >
              Show results
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default Productspage
