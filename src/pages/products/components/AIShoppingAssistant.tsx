import { useState, type FormEvent } from "react"
import { Bot, LoaderCircle, Send, ShoppingCart, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Product } from "@/types/product"
import { useQueryClient } from "@tanstack/react-query"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { useAuthStore } from "@/store/user-store"
import { createAddToCart } from "@/pages/cart/api/addToCart"
import {
  askShoppingAssistant,
  type ShoppingAssistantMessage,
} from "../api/ai-shopping-assistant"

type AssistantMessage = ShoppingAssistantMessage & {
  recommendedProducts?: Product[]
}

type StoredConversation = {
  expiresAt: number
  messages: unknown[]
}

const CONVERSATION_TTL_MS = 5 * 60 * 1000

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

const getConversationStorageKey = (userId: string | null) =>
  `ai-shopping-assistant-conversation-v1:${userId ?? "guest"}`

const parseStoredProduct = (value: unknown): Product | null => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.description !== "string" ||
    typeof value.imageUrl !== "string" ||
    typeof value.isActive !== "boolean" ||
    !isRecord(value.category) ||
    typeof value.category.id !== "string" ||
    typeof value.category.name !== "string" ||
    !isRecord(value.stock) ||
    typeof value.stock.inStock !== "boolean"
  ) {
    return null
  }

  const price = Number(value.price)
  const originalPrice = Number(value.originalPrice)
  const discountPercentage = Number(value.discountPercentage)
  const availableQuantity = Number(value.stock.availableQuantity)
  if (
    !Number.isFinite(price) ||
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(discountPercentage) ||
    !Number.isFinite(availableQuantity)
  ) {
    return null
  }

  return {
    id: value.id,
    name: value.name,
    description: value.description,
    imageUrl: value.imageUrl,
    isActive: value.isActive,
    category: { id: value.category.id, name: value.category.name },
    price,
    originalPrice,
    discountPercentage,
    stock: { inStock: value.stock.inStock, availableQuantity },
  }
}

const readConversation = (userId: string | null): AssistantMessage[] => {
  const storageKey = getConversationStorageKey(userId)
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return []

    const conversation: unknown = JSON.parse(stored)
    if (
      !isRecord(conversation) ||
      typeof conversation.expiresAt !== "number" ||
      !Array.isArray(conversation.messages)
    ) {
      localStorage.removeItem(storageKey)
      return []
    }

    if (conversation.expiresAt <= Date.now()) {
      localStorage.removeItem(storageKey)
      return []
    }

    return conversation.messages.flatMap((message): AssistantMessage[] => {
      if (
        !isRecord(message) ||
        (message.role !== "user" && message.role !== "assistant") ||
        typeof message.content !== "string"
      ) {
        return []
      }

      const recommendedProducts = Array.isArray(message.recommendedProducts)
        ? message.recommendedProducts.flatMap((product) => {
            const parsedProduct = parseStoredProduct(product)
            return parsedProduct ? [parsedProduct] : []
          })
        : undefined

      return [
        {
          role: message.role,
          content: message.content,
          ...(recommendedProducts?.length ? { recommendedProducts } : {}),
        },
      ]
    })
  } catch (error) {
    console.warn("Unable to restore the AI assistant conversation.", error)
    return []
  }
}

const writeConversation = (
  userId: string | null,
  messages: AssistantMessage[]
) => {
  try {
    const conversation: StoredConversation = {
      expiresAt: Date.now() + CONVERSATION_TTL_MS,
      messages: messages.slice(-40),
    }
    localStorage.setItem(
      getConversationStorageKey(userId),
      JSON.stringify(conversation)
    )
  } catch (error) {
    console.warn("Unable to save the AI assistant conversation.", error)
  }
}

const suggestedQuestions = [
  "Find me a bag",
  "Help me choose a product",
  "Compare the best-value options",
]

const AssistantConversation = ({ userId }: { userId: string | null }) => {
  const user = useAuthStore((state) => state.user)
  const [messages, setMessages] = useState<AssistantMessage[]>(() =>
    readConversation(userId)
  )
  const [question, setQuestion] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [addingProductId, setAddingProductId] = useState<string | null>(null)
  const [error, setError] = useState("")
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [, setSearchParams] = useSearchParams()

  const updateMessages = (nextMessages: AssistantMessage[]) => {
    setMessages(nextMessages)
    writeConversation(userId, nextMessages)
  }

  const addProductToCart = async (product: Product) => {
    if (!user) {
      toast.error("Please login to add products to your cart.")
      navigate("/login")
      return
    }

    setAddingProductId(String(product.id))
    try {
      const response = await createAddToCart({
        productId: String(product.id),
        quantity: 1,
      })
      if (!response.success) {
        throw new Error("Unable to add this product to your cart.")
      }

      toast.success(`${product.name} added to cart.`)
      await queryClient.invalidateQueries({ queryKey: ["addToCart"] })
    } catch (requestError) {
      console.error(requestError)
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this product to your cart."
      )
    } finally {
      setAddingProductId(null)
    }
  }

  const sendQuestion = async (value: string) => {
    const trimmedQuestion = value.trim()
    if (!trimmedQuestion || isSending) return

    const userMessage = { role: "user" as const, content: trimmedQuestion }
    const updatedMessages: ShoppingAssistantMessage[] = [
      ...messages.map(({ role, content }) => ({ role, content })),
      userMessage,
    ].slice(-8)
    updateMessages([...messages, userMessage])
    setQuestion("")
    setError("")
    setIsSending(true)

    try {
      const result = await askShoppingAssistant(updatedMessages)
      const { searchTerm } = result
      if (result.isCatalogRelated && searchTerm) {
        if (location.pathname === "/products") {
          setSearchParams((currentParams) => {
            const nextParams = new URLSearchParams(currentParams)
            nextParams.set("search", searchTerm)
            nextParams.set("page", "1")
            nextParams.delete("categoryId")
            nextParams.delete("hasDiscount")
            return nextParams
          })
        } else {
          const searchParams = new URLSearchParams({
            search: searchTerm,
            page: "1",
          })
          navigate(`/products?${searchParams.toString()}`)
        }
      }
      updateMessages([
        ...messages,
        userMessage,
        {
          role: "assistant",
          content: result.reply,
          recommendedProducts: result.recommendedProducts,
        },
      ])
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to contact the AI assistant. Please try again."
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendQuestion(question)
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <header className="flex items-center gap-3 border-b border-border p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="font-bold text-foreground">AI Shopping Assistant</h2>
          <p className="text-xs text-muted-foreground">
            Find, compare, and add catalog products
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-4 flex gap-2">
          <Bot className="mt-1 size-4 shrink-0 text-primary" />
          <p className="rounded-xl bg-muted px-3 py-2 text-sm leading-6 text-foreground">
            I can find products, compare options, and help you add a
            recommendation to your cart.
          </p>
        </div>

        {messages.length === 0 ? (
          <div className="flex flex-col gap-2">
            {suggestedQuestions.map((suggestedQuestion) => (
              <Button
                key={suggestedQuestion}
                type="button"
                variant="outline"
                size="sm"
                disabled={isSending}
                onClick={() => void sendQuestion(suggestedQuestion)}
                className="h-auto justify-start whitespace-normal rounded-xl py-2 text-left"
              >
                {suggestedQuestion}
              </Button>
            ))}
          </div>
        ) : (
          <div aria-live="polite" className="flex flex-col gap-3">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`}>
                <div
                  className={`flex gap-2 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <Bot className="mt-2 size-4 shrink-0 text-primary" />
                  )}
                  <p
                    className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {message.content}
                  </p>
                </div>
                {message.recommendedProducts &&
                  message.recommendedProducts.length > 0 && (
                    <div className="mt-2 ml-6 flex flex-col gap-2">
                      {message.recommendedProducts.map((product) => {
                        const productId = String(product.id)
                        const availableQuantity = Number(
                          product.stock?.availableQuantity ?? 0
                        )
                        return (
                          <div
                            key={productId}
                            className="flex items-center gap-3 rounded-xl border border-border bg-card p-2"
                          >
                            <img
                              src={product.imageUrl}
                              alt=""
                              className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${productId}`}
                                className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                              >
                                {product.name}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {Number(product.price).toLocaleString()} Ks
                                {availableQuantity <= 0 && " · Out of stock"}
                              </p>
                            </div>
                            <Button
                              type="button"
                              size="icon"
                              className="size-9 shrink-0"
                              aria-label={`Add ${product.name} to cart`}
                              disabled={
                                availableQuantity <= 0 ||
                                addingProductId !== null
                              }
                              onClick={() => void addProductToCart(product)}
                            >
                              {addingProductId === productId ? (
                                <LoaderCircle className="animate-spin" />
                              ) : (
                                <ShoppingCart />
                              )}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
              </div>
            ))}
            {isSending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                Thinking...
              </div>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <footer className="border-t border-border p-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <Textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask for product ideas..."
            aria-label="Ask the AI shopping assistant"
            maxLength={1000}
            rows={2}
            disabled={isSending}
            className="min-h-12 resize-y bg-card text-sm"
          />
          <Button
            type="submit"
            disabled={!question.trim() || isSending}
            size="icon"
            className="size-12 shrink-0"
            aria-label="Send question"
          >
            {isSending ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <Send />
            )}
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          AI may be inaccurate. Confirm product details with the store.
        </p>
      </footer>
    </section>
  )
}

const AIShoppingAssistant = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null)

  return (
    <AssistantConversation
      key={userId ?? "guest"}
      userId={userId}
    />
  )
}

export default AIShoppingAssistant
