import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatPrice, getDiscountPercent } from "@/lib/format"
import { createAddToCart } from "@/pages/cart/api/addToCart"
import { useAuthStore } from "@/store/user-store"
import { useUiStore } from "@/store/ui-store"
import { useWishlistStore, type WishlistItem } from "@/store/wishlist-store"

const WishlistDrawer = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const isOpen = useUiStore((state) => state.wishlistOpen)
  const setOpen = useUiStore((state) => state.setWishlistOpen)
  const items = useWishlistStore((state) => state.items)
  const remove = useWishlistStore((state) => state.remove)
  const clear = useWishlistStore((state) => state.clear)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const close = () => setOpen(false)

  const moveToCart = async (item: WishlistItem) => {
    if (user === null) {
      close()
      toast.error("Please sign in to add items to your cart")
      navigate("/login")
      return
    }
    try {
      setPendingId(item.id)
      const response = await createAddToCart({
        productId: item.id,
        quantity: 1,
      })
      if (!response.success) throw new Error("Unable to add to cart")
      remove(item.id)
      await queryClient.invalidateQueries({ queryKey: ["addToCart"] })
      toast.success(`${item.name} added to your cart`)
    } catch (error) {
      console.error(error)
      toast.error("Could not add this item to your cart. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="w-[min(100vw,420px)] max-w-none gap-0 border-l border-border bg-card p-0 sm:max-w-none"
      >
        <SheetTitle className="sr-only">Saved items</SheetTitle>
        <SheetDescription className="sr-only">
          Products you have saved for later.
        </SheetDescription>

        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-5 pr-14">
          <div>
            <p className="eyebrow">Your wishlist</p>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight">
              Saved items
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {items.length === 0
                ? "Keep your favourites in one place."
                : `${items.length} ${items.length === 1 ? "item" : "items"} saved for later`}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-primary/8 text-primary">
              <Heart className="size-9" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">
                Nothing saved yet
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Tap the heart on any product to save it here and pick up where
                you left off later.
              </p>
            </div>
            <Button
              className="mt-1 rounded-full px-5"
              onClick={() => {
                close()
                navigate("/products")
              }}
            >
              Start browsing
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
              {items.map((item) => {
                const discount = getDiscountPercent(item)
                return (
                  <li
                    key={item.id}
                    className="group relative flex gap-3.5 rounded-2xl border border-border bg-background p-3"
                  >
                    <Link
                      to={`/products/${item.id}`}
                      onClick={close}
                      className="size-20 shrink-0 overflow-hidden rounded-xl bg-mist"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="pr-7">
                        {item.categoryName && (
                          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                            {item.categoryName}
                          </p>
                        )}
                        <Link
                          to={`/products/${item.id}`}
                          onClick={close}
                          className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug transition-colors hover:text-primary"
                        >
                          {item.name}
                        </Link>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-bold text-foreground">
                            {formatPrice(item.price)}
                          </span>
                          {discount > 0 && item.originalPrice ? (
                            <>
                              <span className="text-xs text-muted-foreground line-through">
                                {formatPrice(item.originalPrice)}
                              </span>
                              <span className="rounded-full bg-sale/10 px-1.5 py-0.5 text-[10px] font-bold text-sale">
                                -{discount}%
                              </span>
                            </>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          onClick={() => void moveToCart(item)}
                          disabled={!item.inStock || pendingId === item.id}
                          aria-label={`Move ${item.name} to cart`}
                          title={item.inStock ? "Move to cart" : "Sold out"}
                          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                        >
                          <ShoppingBag className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      {!item.inStock && (
                        <p className="mt-1 text-[11px] font-medium text-destructive">
                          Currently sold out
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label={`Remove ${item.name} from saved items`}
                      className="absolute top-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="space-y-3 border-t border-border p-5">
              <Button
                className="h-12 w-full"
                onClick={() => {
                  close()
                  navigate("/products")
                }}
              >
                Continue shopping
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <button
                type="button"
                onClick={() => {
                  clear()
                  toast.success("Wishlist cleared")
                }}
                className="mx-auto flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Clear all saved items
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default WishlistDrawer
