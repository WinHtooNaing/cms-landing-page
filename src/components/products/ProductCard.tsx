import { useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { Check, Heart, Loader2, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { formatPrice, getDiscountPercent } from "@/lib/format"
import { createAddToCart } from "@/pages/cart/api/addToCart"
import { useAuthStore } from "@/store/user-store"
import { useIsWishlisted, useWishlistStore } from "@/store/wishlist-store"
import type { Product } from "@/types/product"

type ProductCardProps = {
  product: Product
  /** Position in the grid, used for a subtle staggered entrance. */
  index?: number
  className?: string
}

const ProductCard = ({ product, index = 0, className }: ProductCardProps) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const isWishlisted = useIsWishlisted(product.id)

  const [isAdding, setIsAdding] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const availableQuantity = Number(product.stock?.availableQuantity ?? 0)
  const isOutOfStock = availableQuantity <= 0
  const isLowStock = !isOutOfStock && availableQuantity <= 5
  const discount = getDiscountPercent(product)
  const price = Number(product.price)

  const handleWishlist = () => {
    const added = toggleWishlist({
      id: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      price,
      originalPrice:
        product.originalPrice != null ? Number(product.originalPrice) : null,
      discountPercentage: discount > 0 ? discount : null,
      categoryName: product.category?.name,
      inStock: !isOutOfStock,
    })
    toast.success(
      added ? "Saved to your wishlist" : "Removed from your wishlist",
      { position: "bottom-right" }
    )
  }

  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return

    if (user === null) {
      toast.error("Please sign in to add items to your cart", {
        position: "top-right",
      })
      navigate("/login")
      return
    }

    try {
      setIsAdding(true)
      const response = await createAddToCart({
        productId: product.id,
        quantity: 1,
      })
      if (!response.success) throw new Error("Unable to add to cart")

      await queryClient.invalidateQueries({ queryKey: ["addToCart"] })
      toast.success(`${product.name} added to cart`, {
        position: "bottom-right",
      })
      setJustAdded(true)
      if (addedTimer.current) clearTimeout(addedTimer.current)
      addedTimer.current = setTimeout(() => setJustAdded(false), 1800)
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <article
      className={cn(
        "group animate-rise relative flex h-full flex-col rounded-2xl border border-border/80 bg-card p-3 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-border hover:shadow-[0_28px_48px_-32px_rgba(52,36,24,0.4)]",
        className
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-mist">
        <Link
          to={`/products/${product.id}`}
          className="block size-full"
          aria-label={product.name}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading={index < 4 ? "eager" : "lazy"}
            className={cn(
              "size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]",
              isOutOfStock && "opacity-60 grayscale-[45%]"
            )}
          />
        </Link>

        {/* Top-left status */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
          {discount > 0 && !isOutOfStock && (
            <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold tracking-wide text-sale-foreground shadow-sm">
              -{discount}%
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-ink/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-sm">
              Sold out
            </span>
          )}
          {isLowStock && (
            <span className="rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-sm">
              Only {availableQuantity} left
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from saved items`
              : `Save ${product.name} for later`
          }
          aria-pressed={isWishlisted}
          className={cn(
            "absolute top-2.5 right-2.5 inline-flex size-9 items-center justify-center rounded-full bg-card/90 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-card",
            isWishlisted ? "text-sale" : "text-foreground/70 hover:text-sale"
          )}
        >
          <Heart
            className={cn("size-4", isWishlisted && "fill-current")}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5 pb-1">
        <p className="truncate text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {product.category?.name}
          {product.brand?.name ? ` · ${product.brand.name}` : ""}
        </p>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 line-clamp-2 min-h-[2.7em] text-[15px] leading-snug font-semibold text-foreground transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold tracking-tight text-ink sm:text-base">
              {formatPrice(price)}
            </p>
            {discount > 0 && product.originalPrice ? (
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                <span className="line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="font-semibold text-sale">Save {discount}%</span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {isOutOfStock
                  ? "Currently unavailable"
                  : isLowStock
                    ? "Selling fast"
                    : "In stock · Ready to ship"}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleAddToCart()}
            disabled={isOutOfStock || isAdding}
            aria-label={
              isOutOfStock
                ? `${product.name} is sold out`
                : `Add ${product.name} to cart`
            }
            title={isOutOfStock ? "Sold out" : "Add to cart"}
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none sm:size-10",
              justAdded
                ? "bg-success hover:bg-success"
                : "bg-ink hover:bg-primary hover:text-primary-foreground"
            )}
          >
            {isAdding ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : justAdded ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <ShoppingBag className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
