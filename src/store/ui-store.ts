import { create } from "zustand"

type UiState = {
  assistantOpen: boolean
  setAssistantOpen: (open: boolean) => void
  wishlistOpen: boolean
  setWishlistOpen: (open: boolean) => void
}

/** Small global UI store so the header, footer and prompts can open the same drawers. */
export const useUiStore = create<UiState>()((set) => ({
  assistantOpen: false,
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
  wishlistOpen: false,
  setWishlistOpen: (wishlistOpen) => set({ wishlistOpen }),
}))
