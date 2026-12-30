import { create } from "zustand"
import { persist } from "zustand/middleware"

export type WishlistItem = {
  id: string
  name: string
  imageUrl: string
  price: number
  originalPrice: number | null
  discountPercentage: number | null
  categoryName?: string
  inStock: boolean
  addedAt: number
}

export type WishlistInput = Omit<WishlistItem, "addedAt">

type WishlistState = {
  items: WishlistItem[]
  /** Adds the item when missing, removes it when present. Returns true if added. */
  toggle: (item: WishlistInput) => boolean
  remove: (id: string) => void
  clear: () => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const exists = get().items.some((saved) => saved.id === item.id)
        if (exists) {
          set({ items: get().items.filter((saved) => saved.id !== item.id) })
          return false
        }
        set({
          items: [{ ...item, addedAt: Date.now() }, ...get().items],
        })
        return true
      },
      remove: (id) =>
        set({ items: get().items.filter((saved) => saved.id !== id) }),
      clear: () => set({ items: [] }),
    }),
    { name: "tech-haven-wishlist", version: 1 }
  )
)

export const useIsWishlisted = (id: string | undefined) =>
  useWishlistStore((state) =>
    id ? state.items.some((item) => item.id === id) : false
  )
