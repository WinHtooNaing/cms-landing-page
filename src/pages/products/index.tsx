import ProductLists from "@/components/products/ProductLists"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { motion } from "motion/react"
import { getCategories } from "./api/categories"
import { useQuery } from "@tanstack/react-query"
import { getAllProducts } from "./api/products"
import ProductSkeleton from "@/components/skeleton/ProductSkeleton"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { cn } from "cn"
import { useSearchParams } from "react-router-dom"
import {
  Search,
  X,
} from "lucide-react"
import { useState } from "react"
const sidebarVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35 },
  },
}

const Productspage = () => {
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPage = Number(searchParams.get("page"))
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const requestedLimit = Number(searchParams.get("limit"))
  const limit = [12, 18, 24].includes(requestedLimit) ? requestedLimit : 12
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc"
  const requestedCategoryId = searchParams.get("categoryId")
  const categoryId = requestedCategoryId ? requestedCategoryId : undefined
  const search = searchParams.get("search")?.trim() ?? ""
  const hasDiscount = searchParams.get("hasDiscount") === "true"

  const updateSearchParams = (updates: Record<string, string | null>) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null) {
          nextParams.delete(key)
        } else {
          nextParams.set(key, value)
        }
      })
      return nextParams
    })
  }

  const products = useQuery({
    queryKey: [
      "products",
      page,
      limit,
      sortOrder,
      categoryId,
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
        undefined,
        hasDiscount,
      )
      return response.data
    },
  })

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await getCategories()
      return response.data
    },
  })
  const categoryItems = categories.data ?? []
  const visibleCategories = showAllCategories
    ? categoryItems
    : categoryItems.filter(
        (category, index) =>
          index < 5 || String(category.id) === categoryId
      )

  if (products.isPending && categories.isPending) {
    return (
      <>
        <section className="mt-20 flex min-h-screen flex-col gap-6 px-[5%] py-10 xl:flex-row">
          <aside className="h-fit w-full shrink-0 rounded-2xl border border-white/60 bg-white/30 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-2xl xl:sticky xl:top-28 xl:w-1/5">
            <div>
              <Card>
                <Skeleton className="h-50 w-full" />
              </Card>
            </div>
          </aside>
          <div className="grid w-full min-w-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        </section>
      </>
    )
  }
  return (
    <section className="relative mt-30 flex min-h-screen flex-col gap-6 px-[5%] py-10 xl:flex-row">
      {/* Background Glow */}
      <div className="pointer-events-none fixed top-40 left-0 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
      <div className="pointer-events-none fixed top-1/2 right-0 -z-10 h-72 w-72 rounded-full bg-violet-300/20 blur-[100px]" />

      {/* Sidebar */}
      <motion.aside
        variants={sidebarVariants}
        initial="hidden"
        animate="visible"
        className="h-fit w-full shrink-0 rounded-2xl border border-white/60 bg-white/30 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-2xl xl:sticky xl:top-28 xl:w-1/5"
      >
        {/* Categories */}
        <motion.div variants={itemVariants}>
          <h1 className="mb-6 text-lg font-bold text-foreground">
            Product Categories
          </h1>
        </motion.div>

        <motion.div
          variants={sidebarVariants}
          className="grid grid-cols-2 gap-y-4 sm:grid-cols-3 md:grid-cols-1"
        >
          {visibleCategories.map((categoryName) => (
            <motion.div
              key={categoryName.id}
              variants={itemVariants}
              whileHover={{ x: 4 }}
              className="flex items-center gap-3"
            >
              <Checkbox
                id={categoryName.id.toString()}
                checked={categoryId == categoryName.id.toString()}
                onCheckedChange={(checked) => {
                  updateSearchParams({
                    categoryId: checked ? String(categoryName.id) : null,
                    page: "1",
                  })
                }}
                className="border-primary/40 data-[state=checked]:bg-primary"
              />

              <Label
                htmlFor={categoryName.id.toString()}
                className="cursor-pointer text-sm text-foreground/80 transition-colors hover:text-primary"
              >
                {categoryName.name}
              </Label>
            </motion.div>
          ))}
        </motion.div>
        {categoryItems.length > 5 && (
          <button
            type="button"
            onClick={() => setShowAllCategories((showAll) => !showAll)}
            className="mt-4 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
            aria-expanded={showAllCategories}
          >
            {showAllCategories ? "See less" : "See more"}
          </button>
        )}

        {/* Divider */}
        <div className="my-6 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent" />

        {/* Sort By */}
        <motion.div variants={itemVariants}>
          <h1 className="mb-5 text-base font-bold text-foreground">Sort by</h1>

          <div className="flex flex-col gap-4 sm:flex-row md:flex-col">
            <motion.div
              whileHover={{ x: 4 }}
              className="flex items-center gap-3"
            >
              <Checkbox
                id="sort-oldest"
                checked={sortOrder === "asc"}
                onCheckedChange={() =>
                  updateSearchParams({ sortOrder: "asc", page: "1" })
                }
              />
              <Label
                htmlFor="sort-oldest"
                className="cursor-pointer text-sm text-foreground/80"
              >
              Oldest
              </Label>
            </motion.div>

            <motion.div
              whileHover={{ x: 4 }}
              className="flex items-center gap-3"
            >
              <Checkbox
                id="sort-latest"
                checked={sortOrder === "desc"}
                onCheckedChange={() =>
                  updateSearchParams({ sortOrder: "desc", page: "1" })
                }
              />
              <Label
                htmlFor="sort-latest"
                className="cursor-pointer text-sm text-foreground/80"
              >
                Latest
              </Label>
            </motion.div>
          </div>
        </motion.div>

        <div className="mt-6">
          <h2 className="mb-5 text-base font-bold text-foreground">
            Discount
          </h2>
          <div className="flex items-center gap-3">
            <Checkbox
              id="discount-filter"
              checked={hasDiscount}
              onCheckedChange={(checked) =>
                updateSearchParams({
                  hasDiscount: checked === true ? "true" : null,
                  page: "1",
                })
              }
            />
            <Label
              htmlFor="discount-filter"
              className="cursor-pointer text-sm text-foreground/80"
            >
              Discounted only
            </Label>
          </div>
        </div>
      </motion.aside>

      {/* Product Lists */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full min-w-0 flex-1"
      >
        <div className="mb-6 flex justify-end">
          <form
            key={search}
            className="flex w-full min-w-0 items-center gap-2 rounded-2xl border border-primary/15 bg-card/80 p-2 shadow-lg shadow-primary/5 backdrop-blur-xl transition-shadow focus-within:border-primary/40 focus-within:shadow-primary/10 sm:max-w-md"
            onSubmit={(event) => {
              event.preventDefault()
              const formData = new FormData(event.currentTarget)
              updateSearchParams({
                search: String(formData.get("search") ?? "").trim() || null,
                page: "1",
              })
            }}
          >
            <Search
              className="ml-2 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <input
              name="search"
              type="search"
              defaultValue={search}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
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
                className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>
        </div>

        {products.isError ? (
          <div role="alert" className="mt-10 text-center text-destructive">
            Products could not be loaded. Please try again.
            <button
              type="button"
              onClick={() => void products.refetch()}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {products.isPending ? (
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : (products.data?.items.length ?? 0) > 0 ? (
              <ProductLists products={products.data?.items ?? []} />
            ) : (
              <div className="mt-10 text-center text-muted-foreground">
                No products found
              </div>
            )}
            {products.data && (products.data.items.length !== 0) && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="mt-8 flex flex-wrap items-center justify-between gap-4"
              >
                <Label>
                  {products.data.pagination.total === 0
                    ? "Showing 0 of 0 products"
                    : `Showing ${(page - 1) * limit + 1}-${(page - 1) * limit + products.data.items.length} of ${products.data.pagination.total} products`}
                </Label>

                {products.data.pagination.totalPages >= 1 && (
                  <Pagination className="w-auto">
                    <PaginationContent className="gap-2 p-2">
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          aria-disabled={page <= 1}
                          onClick={(event) => {
                            event.preventDefault()
                            updateSearchParams({
                              page: String(Math.max(1, page - 1)),
                            })
                          }}
                          className={cn(
                            "rounded-lg bg-primary/10 transition-colors hover:bg-primary/20",
                            page <= 1 && "pointer-events-none opacity-40"
                          )}
                        />
                      </PaginationItem>
                      {Array.from(
                        {
                          length: Math.min(
                            5,
                            products.data.pagination.totalPages
                          ),
                        },
                        (_, index) => {
                          const totalPages =
                            products.data?.pagination.totalPages ?? 1
                          const firstPage = Math.max(
                            1,
                            Math.min(page - 2, totalPages - 4)
                          )
                          const pageNumber = firstPage + index
                          return (
                            <PaginationItem key={pageNumber}>
                              <PaginationLink
                                href="#"
                                isActive={pageNumber === page}
                                onClick={(event) => {
                                  event.preventDefault()
                                  updateSearchParams({
                                    page: String(pageNumber),
                                  })
                                }}
                                className={cn(
                                  "rounded-lg",
                                  pageNumber === page &&
                                    "border border-primary/20 bg-primary/10 font-bold text-primary"
                                )}
                              >
                                {pageNumber}
                              </PaginationLink>
                            </PaginationItem>
                          )
                        }
                      )}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          aria-disabled={
                            page >= products.data.pagination.totalPages
                          }
                          onClick={(event) => {
                            event.preventDefault()
                            updateSearchParams({
                              page: String(
                                Math.min(
                                  products.data?.pagination.totalPages ?? page,
                                  page + 1
                                )
                              ),
                            })
                          }}
                          className={cn(
                            "rounded-lg bg-primary/10 transition-colors hover:bg-primary/20",
                            page >= products.data.pagination.totalPages &&
                              "pointer-events-none opacity-40"
                          )}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}

                <Field
                  orientation="horizontal"
                  className="w-full justify-center sm:w-auto sm:justify-end"
                >
                  <div className="flex items-center gap-2">
                    <FieldLabel htmlFor="select-rows-per-page">
                      Count per page
                    </FieldLabel>
                    <Select
                      value={String(limit)}
                      onValueChange={(value) => {
                        if (value) {
                          updateSearchParams({ limit: value, page: "1" })
                        }
                      }}
                    >
                      <SelectTrigger className="w-20" id="select-rows-per-page">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="start">
                        <SelectGroup>
                          <SelectItem value="6">6</SelectItem>
                          <SelectItem value="12">12</SelectItem>
                          <SelectItem value="18">18</SelectItem>
                          <SelectItem value="24">24</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </Field>
              </motion.div>
            )}
          </>
        )}
      </motion.div>
    </section>
  )
}

export default Productspage
