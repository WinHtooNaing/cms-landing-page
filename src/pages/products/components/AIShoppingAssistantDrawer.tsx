import { Sparkles } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useUiStore } from "@/store/ui-store"
import AIShoppingAssistant from "./AIShoppingAssistant"

const AIShoppingAssistantDrawer = () => {
  const open = useUiStore((state) => state.assistantOpen)
  const setOpen = useUiStore((state) => state.setAssistantOpen)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open AI shopping assistant"
        className="group fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-ink p-0 text-white shadow-2xl shadow-ink/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground sm:right-6 sm:bottom-6 sm:h-14 sm:w-auto sm:justify-start sm:gap-2.5 sm:pr-5 sm:pl-2"
      >
        <span className="relative flex size-10 items-center justify-center rounded-full bg-white/10">
          <Sparkles className="size-5 text-gold" aria-hidden="true" />
          <span
            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-ink transition-colors group-hover:ring-primary"
            aria-hidden="true"
          />
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-[10px] font-medium tracking-[0.14em] text-white/60 uppercase">
            AI assistant
          </span>
          <span className="block text-sm font-semibold">Ask anything</span>
        </span>
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          id="ai-shopping-assistant-drawer"
          side="right"
          className="h-dvh w-[min(100vw,440px)] max-w-none gap-0 border-l border-border bg-card p-0 sm:max-w-none"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>AI Shopping Assistant</SheetTitle>
            <SheetDescription>
              Ask questions and compare products in the catalog.
            </SheetDescription>
          </SheetHeader>
          <AIShoppingAssistant />
        </SheetContent>
      </Sheet>
    </>
  )
}

export default AIShoppingAssistantDrawer
