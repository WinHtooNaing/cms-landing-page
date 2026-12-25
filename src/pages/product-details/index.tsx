import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Heart,
  Loader2,
  Minus,
  Package,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { formatPrice, getDiscountPercent, getSavingAmount } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  createAddToCart,
  type createAddToCartProps,
} from "@/pages/cart/api/addToCart"
import { useAuthStore } from "@/store/user-store"
import { useIsWishlisted, useWishlistStore } from "@/store/wishlist-store"
import { getProductDetail, getProductsByCategory } from "./api/product-details"
import ProductDetailsSkeleton from "./components/ProductDetailsSkeleton"
import RelatedProduct from "./components/RelatedProduct"

const ProductDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const isWishlisted = useIsWishlisted(id)

  const [quantity, setQuantity] = useState(1)
  const [pendingAction, setPendingAction] = useState<
    "cart" | "buy" | null
  >(null)

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => (await getProductDetail(id ?? "")).data,
    enabled: !!id,
    retry: false,
  })

  const { data: relatedProducts } = useQuery({
    queryKey: ["relatedProducts", data?.category.id],
    queryFn: async () =>
      (await getProductsByCategory(data?.category.id ?? "")).data.items,
    enabled: !!data?.category.id,
  })

  if (isPending) return <ProductDetailsSkeleton />

  if (isError) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          We couldn't load this product
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          The product may be unavailable right now or there was a connection
          problem. Try again or head back to the catalogue.
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-3">
          <Button onClick={() => void refetch()} className="rounded-full px-5">
            <RotateCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link
            to="/products"
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Back to products
          </Link>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary/8 text-primary">
          <Package className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Product not found
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Sorry, the product you are looking for does not exist or has been
          removed from the catalogue.
        </p>
        <Button
          render={<Link to="/products" />}
          nativeButton={false}
          className="mt-1 rounded-full px-5"
        >
          Browse products
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    )
  }

  const availableStock = Number(data.stock?.availableQuantity ?? 0)
  const isOutOfStock = availableStock <= 0
  const isLowStock = !isOutOfStock && availableStock <= 5
  const maxQuantity = Math.max(1, availableStock)
  const clampedQuantity = Math.min(quantity, maxQuantity)

  const price = Number(data.price) || 0
  const originalPrice = Number(data.originalPrice) || 0
  const discount = getDiscountPercent(data)
  const saving = getSavingAmount(data)
  const hasDiscount = discount > 0 && originalPrice > price

  const related = (relatedProducts ?? []).filter(
    (product) => product.id !== data.id
  )

  const handleWishlist = () => {
    const added = toggleWishlist({
      id: data.id,
      name: data.name,
      imageUrl: data.imageUrl,
      price,
      originalPrice: hasDiscount ? originalPrice : null,
      discountPercentage: hasDiscount ? discount : null,
      categoryName: data.category?.name,
      inStock: !isOutOfStock,
    })
    toast.success(
      added ? "Saved to your wishlist" : "Removed from your wishlist",
      { position: "bottom-right" }
    )
  }

  const addToCart = async (
    payload: createAddToCartProps,
    action: "cart" | "buy"
  ) => {
    if (user === null) {
      toast.error("Please sign in to add items to your cart", {
        position: "top-right",
      })
      navigate("/login")
      return
    }

    setPendingAction(action)
    try {
      const response = await createAddToCart(payload)
      if (!response.success) throw new Error("Unable to add product to cart")

      await queryClient.invalidateQueries({ queryKey: ["addToCart"] })

      if (action === "buy") {
        navigate("/cart")
        return
      }

      toast.success(`${data.name} added to cart`, {
        position: "bottom-right",
      })
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong. Please try again.")
    } finally {
      setPendingAction(null)
    }
  }

  const isBusy = pendingAction !== null

  const details = [
    { label: "Category", value: data.category?.name || "—" },
    { label: "Brand", value: data.brand?.name || "Unbranded" },
    ...(data.sku ? [{ label: "SKU", value: data.sku }] : []),
    {
      label: "Availability",
      value: isOutOfStock
        ? "Out of stock"
        : isLowStock
          ? `Only ${availableStock} left in stock`
          : "In stock — ready to ship",
    },
  ]

  return (
    <div className="pb-4">
      <div className="wrap pt-5 sm:pt-7">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="transition-colors hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                to="/products"
                className="transition-colors hover:text-primary"
              >
                Shop
              </Link>
            </li>
            {data.category?.name && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    to={`/products?categoryId=${data.category.id}`}
                    className="transition-colors hover:text-primary"
                  >
                    {data.category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li className="max-w-[220px] truncate font-medium text-foreground">
              {data.name}
            </li>
          </ol>
        </nav>

        {/* Main */}
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          {/* Gallery */}
          <div className="animate-fade-in">
            <div className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-[1.75rem] border border-border/70 bg-mist p-6 sm:p-10">
              <div
                aria-hidden="true"
                className="bg-dots pointer-events-none absolute inset-0 opacity-70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 size-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 blur-3xl"
              />

              <img
                src={data.imageUrl}
                alt={data.name}
                className={cn(
                  "relative z-10 size-full object-contain drop-shadow-[0_28px_36px_rgba(52,36,24,0.16)] transition-transform duration-700 ease-out",
                  isOutOfStock
                    ? "opacity-70 grayscale-[35%]"
                    : "group-hover:scale-[1.03]"
                )}
              />

              {/* Top-left badges */}
              <div className="absolute top-4 left-4 z-20 flex flex-col items-start gap-2 sm:top-5 sm:left-5">
                {hasDiscount && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sale px-3 py-1.5 text-xs font-bold tracking-wide text-sale-foreground shadow-sm">
                    -{discount}% OFF
                  </span>
                )}
                {isLowStock && (
                  <span className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                    Only {availableStock} left
                  </span>
                )}
              </div>

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  isWishlisted
                    ? `Remove ${data.name} from saved items`
                    : `Save ${data.name} for later`
                }
                aria-pressed={isWishlisted}
                className={cn(
                  "absolute top-4 right-4 z-20 inline-flex size-11 items-center justify-center rounded-full bg-card/95 shadow-md shadow-ink/10 backdrop-blur-sm transition-all duration-200 hover:scale-105 sm:top-5 sm:right-5",
                  isWishlisted
                    ? "text-sale"
                    : "text-foreground/70 hover:text-sale"
                )}
              >
                <Heart
                  className={cn("size-5", isWishlisted && "fill-current")}
                  aria-hidden="true"
                />
              </button>

              {isOutOfStock && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/35 backdrop-blur-[2px]">
                  <span className="rounded-full bg-ink px-7 py-3 text-sm font-bold tracking-[0.18em] text-white uppercase shadow-xl">
                    Sold out
                  </span>
                </div>
              )}
            </div>

            {/* Reassurance under image */}
            <div className="mt-4 hidden grid-cols-3 gap-3 sm:grid">
              {[
                { icon: Truck, title: "Nationwide delivery", sub: "Across Myanmar" },
                { icon: ShieldCheck, title: "Secure payment", sub: "KBZPay & WavePay" },
                { icon: BadgeCheck, title: "Genuine product", sub: "Trusted brands" },
              ].map(({ icon: Icon, title, sub }) => (
                <div
                  key={title}
                  className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card px-3.5 py-3"
                >
                  <Icon
                    className="size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-xs font-semibold text-foreground">
                      {title}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {sub}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div
            className="animate-rise flex flex-col py-1"
            style={{ animationDelay: "80ms" }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/products?categoryId=${data.category.id}`}
                className="rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/12"
              >
                {data.category.name}
              </Link>
              {data.brand?.name && (
                <Link
                  to={`/products?brandId=${data.brand.id}`}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {data.brand.name}
                </Link>
              )}
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                  Sold out
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sale/10 px-3 py-1 text-xs font-semibold text-sale">
                  Low stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                  <Check className="size-3.5" aria-hidden="true" />
                  In stock
                </span>
              )}
            </div>

            <h1 className="mt-4 text-[1.9rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance sm:text-4xl">
              {data.name}
            </h1>

            {/* Price panel */}
            <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.1rem]">
                  {formatPrice(price)}
                </span>
                {hasDiscount && (
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                {hasDiscount && (
                  <span className="rounded-full bg-sale px-2.5 py-1 text-xs font-bold text-sale-foreground">
                    -{discount}%
                  </span>
                )}
              </div>
              {hasDiscount && saving > 0 && (
                <p className="mt-2 text-sm font-medium text-success">
                  You save {formatPrice(saving)} on this item
                </p>
              )}
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                Pay securely with KBZPay or WavePay at checkout. Prices are in
                Myanmar Kyat.
              </p>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h2 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                About this product
              </h2>
              <p className="mt-2.5 text-[15px] leading-7 text-foreground/80">
                {data.description ||
                  `Discover ${data.name}, a product selected for quality and value. Check the product details and availability before purchasing.`}
              </p>
            </div>

            {/* Purchase controls */}
            <div className="mt-7 rounded-2xl border border-border bg-card p-4 sm:p-5">
              {isOutOfStock ? (
                <div className="flex items-start gap-3 rounded-xl bg-destructive/6 p-3.5">
                  <AlertCircle
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-foreground">
                      Currently unavailable
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      This product is out of stock. Save it to your wishlist or
                      explore similar items below.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Quantity
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 text-xs",
                        isLowStock
                          ? "font-medium text-sale"
                          : "text-muted-foreground"
                      )}
                    >
                      {isLowStock
                        ? `Only ${availableStock} left — order soon`
                        : `${availableStock} available in stock`}
                    </p>
                  </div>

                  <div className="flex h-11 items-center rounded-full border border-border bg-background p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                      disabled={clampedQuantity <= 1 || isBusy}
                      aria-label="Decrease quantity"
                      className="inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="w-10 text-center text-sm font-bold tabular-nums"
                    >
                      {clampedQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((value) => Math.min(maxQuantity, value + 1))
                      }
                      disabled={clampedQuantity >= maxQuantity || isBusy}
                      aria-label="Increase quantity"
                      className="inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Button
                  type="button"
                  size="lg"
                  disabled={isOutOfStock || isBusy}
                  onClick={() =>
                    void addToCart(
                      { productId: data.id.toString(), quantity: clampedQuantity },
                      "cart"
                    )
                  }
                  className="h-12 w-full rounded-full text-[15px] font-semibold"
                >
                  {pendingAction === "cart" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="size-4" aria-hidden="true" />
                  )}
                  {isOutOfStock ? "Out of stock" : "Add to cart"}
                </Button>

                <Button
                  type="button"
                  variant="ink"
                  size="lg"
                  disabled={isOutOfStock || isBusy}
                  onClick={() =>
                    void addToCart(
                      { productId: data.id.toString(), quantity: clampedQuantity },
                      "buy"
                    )
                  }
                  className="h-12 w-full rounded-full text-[15px] font-semibold"
                >
                  {pendingAction === "buy" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="size-4" aria-hidden="true" />
                  )}
                  Buy now
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="size-4 text-primary" aria-hidden="true" />
                  Delivered nationwide
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  Secure KBZPay / WavePay checkout
                </span>
              </div>
            </div>

            {/* Details list */}
            <dl className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card text-sm">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="text-right font-semibold text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {isOutOfStock && (
              <Link
                to="/products"
                className="group mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary"
              >
                Explore similar products
                <ChevronRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>
        </div>
      </div>

      <RelatedProduct relatedProducts={related} />
    </div>
  )
}

export default ProductDetails
