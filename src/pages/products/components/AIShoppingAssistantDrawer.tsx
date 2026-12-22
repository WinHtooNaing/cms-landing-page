import { Bot } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import AIShoppingAssistant from "./AIShoppingAssistant"

const AIShoppingAssistantDrawer = () => (
  <Sheet>
    <SheetTrigger
      aria-label="Open AI shopping assistant"
      title="Open AI shopping assistant"
      render={
        <Button
          type="button"
          size="icon"
          className="fixed right-5 bottom-5 z-40 size-14 rounded-full shadow-lg shadow-primary/30 sm:right-7 sm:bottom-7"
        />
      }
    >
      <Bot className="size-6" />
    </SheetTrigger>
    <SheetContent
      id="ai-shopping-assistant-drawer"
      side="right"
      className="h-dvh w-[min(100vw,420px)] max-w-none gap-0 border-slate-200 bg-white p-0"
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
)

export default AIShoppingAssistantDrawer
