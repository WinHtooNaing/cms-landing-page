import type { Product } from "@/types/product"
import { getAllProducts } from "./products"

export type ShoppingAssistantMessage = {
  role: "user" | "assistant"
  content: string
}

type ShoppingAssistantResponse = {
  reply?: string
  isCatalogRelated?: boolean
  recommendedProductIds?: string[]
  error?: string
}

export type ShoppingAssistantReply = {
  reply: string
  isCatalogRelated: boolean
  recommendedProducts: Product[]
  searchTerm?: string
}

type AssistantResponseCacheEntry = {
  expiresAt: number
  reply: string
  isCatalogRelated: boolean
  recommendedProductIds: string[]
}

const ASSISTANT_CACHE_KEY = "ai-shopping-assistant-cache-v1"
const ASSISTANT_CACHE_TTL_MS = 5 * 60 * 1000
const ASSISTANT_CACHE_MAX_ENTRIES = 20
const assistantApiBaseUrl =
  import.meta.env.VITE_AI_ASSISTANT_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:3001"

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

const isAssistantCacheEntry = (
  value: unknown
): value is AssistantResponseCacheEntry =>
  isRecord(value) &&
  typeof value.expiresAt === "number" &&
  typeof value.reply === "string" &&
  typeof value.isCatalogRelated === "boolean" &&
  Array.isArray(value.recommendedProductIds) &&
  value.recommendedProductIds.every((id) => typeof id === "string")

const readAssistantCache = (): Record<string, AssistantResponseCacheEntry> => {
  try {
    const stored = localStorage.getItem(ASSISTANT_CACHE_KEY)
    if (!stored) return {}

    const parsed: unknown = JSON.parse(stored)
    if (!isRecord(parsed)) {
      console.warn("Assistant response cache has an invalid format.")
      return {}
    }

    const entries: Record<string, AssistantResponseCacheEntry> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (isAssistantCacheEntry(value)) {
        entries[key] = value
      }
    }
    return entries
  } catch (error) {
    console.warn("Unable to read assistant response cache.", error)
    return {}
  }
}

const writeAssistantCache = (
  entries: Record<string, AssistantResponseCacheEntry>
) => {
  try {
    localStorage.setItem(ASSISTANT_CACHE_KEY, JSON.stringify(entries))
  } catch (error) {
    console.warn("Unable to save assistant response cache.", error)
  }
}

const createAssistantCacheKey = async (value: string) => {
  if (!globalThis.crypto?.subtle) return null

  try {
    const bytes = new TextEncoder().encode(value)
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes)
    const hash = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("")
    return hash
  } catch (error) {
    console.warn("Unable to create assistant response cache key.", error)
    return null
  }
}

const getCachedAssistantResponse = (key: string) => {
  const entries = readAssistantCache()
  const cached = entries[key]
  if (!cached) return null

  if (cached.expiresAt <= Date.now()) {
    delete entries[key]
    writeAssistantCache(entries)
    return null
  }

  return cached
}

const cacheAssistantResponse = (
  key: string,
  response: Omit<AssistantResponseCacheEntry, "expiresAt">
) => {
  const now = Date.now()
  const entries = readAssistantCache()
  for (const [entryKey, entry] of Object.entries(entries)) {
    if (entry.expiresAt <= now) delete entries[entryKey]
  }

  while (Object.keys(entries).length >= ASSISTANT_CACHE_MAX_ENTRIES) {
    const oldestEntry = Object.entries(entries).sort(
      ([, first], [, second]) => first.expiresAt - second.expiresAt
    )[0]
    if (!oldestEntry) break
    delete entries[oldestEntry[0]]
  }

  entries[key] = {
    ...response,
    expiresAt: now + ASSISTANT_CACHE_TTL_MS,
  }
  writeAssistantCache(entries)
}

const toFiniteNumber = (value: unknown): number | null => {
  if (typeof value !== "number" && typeof value !== "string") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const getCatalogSearchTerm = (question: string) =>
  question
    .replace(
      /\b(?:please|can you|can i|could you|find|me|search(?: for)?|look(?:ing)? for|show me|recommend|suggest|i need|i want|i am looking for|i'm looking for|do you have|products?|items?|compare|best|value|options?|help|choose|what|which|is|are|there|currently|in|stock|have|this|that|it|for|to|do|you|does|the|of|my|should|know|before|buying|worth|price|details?|tell|about|add|cart|a|an)\b/gi,
      " "
    )
    .replace(/\b([a-z][a-z0-9-]*)products?\b/gi, "$1")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100)

export const askShoppingAssistant = async (
  messages: ShoppingAssistantMessage[]
) => {
  const latestQuestion = [...messages]
    .reverse()
    .find((message) => message.role === "user")?.content
    .trim()
  let searchTerm = latestQuestion
    ? getCatalogSearchTerm(latestQuestion) || undefined
    : undefined
  let catalogProducts: Product[]

  if (searchTerm) {
    const searchResponse = await getAllProducts(1, 24, "desc", undefined, searchTerm)
    catalogProducts = searchResponse.data.items

    if (catalogProducts.length === 0) {
      const searchTerms = [...new Set(searchTerm.split(/\s+/))].filter(
        (term) => term.length > 1
      )
      if (searchTerms.length > 1) {
        const fallbackResponses = await Promise.all(
          searchTerms.map((term) =>
            getAllProducts(1, 24, "desc", undefined, term)
          )
        )
        const matchIndex = fallbackResponses.findIndex(
          (result) => result.data.items.length > 0
        )
        if (matchIndex >= 0) {
          searchTerm = searchTerms[matchIndex]
          catalogProducts = fallbackResponses[matchIndex].data.items
        }
      }
    }

  } else {
    const catalogResponse = await getAllProducts(1, 24, "desc")
    catalogProducts = catalogResponse.data.items
  }

  const productContext = catalogProducts.slice(0, 24).flatMap((product) => {
    const price = toFiniteNumber(product.price)
    if (price === null || !product.name?.trim()) return []

    return [
      {
        id: String(product.id),
        name: product.name.slice(0, 200),
        description:
          typeof product.description === "string"
            ? product.description.slice(0, 400)
            : "",
        category:
          typeof product.category?.name === "string"
            ? product.category.name.slice(0, 100)
            : "Uncategorized",
        price,
        originalPrice: toFiniteNumber(product.originalPrice) ?? 0,
        discountPercentage: toFiniteNumber(product.discountPercentage) ?? 0,
        availableQuantity:
          toFiniteNumber(product.stock?.availableQuantity) ?? 0,
      },
    ]
  })

  if (productContext.length === 0 && catalogProducts.length > 0) {
    throw new Error(
      "No usable catalog product details were returned by the products API."
    )
  }

  const cacheKey = await createAssistantCacheKey(
    JSON.stringify({ messages, products: productContext })
  )
  if (cacheKey) {
    const cached = getCachedAssistantResponse(cacheKey)
    if (cached) {
      const recommendedIds = new Set(cached.recommendedProductIds)
      return {
        reply: cached.reply,
        isCatalogRelated: cached.isCatalogRelated,
        recommendedProducts: catalogProducts
          .filter((product) => recommendedIds.has(String(product.id)))
          .slice(0, 3),
        searchTerm,
      }
    }
  }

  const response = await fetch(`${assistantApiBaseUrl}/api/ai-shopping-assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      products: productContext,
      messages,
    }),
  })

  const responseBody = await response.text()
  let result: ShoppingAssistantResponse
  try {
    result = JSON.parse(responseBody) as ShoppingAssistantResponse
  } catch {
    throw new Error(
      `The assistant API returned an invalid response (HTTP ${response.status}). ` +
        "Check that the server API route is running and configured."
    )
  }

  if (!response.ok) {
    throw new Error(result.error || "The AI assistant could not respond.")
  }
  if (!result.reply) {
    throw new Error("The AI assistant returned an empty response.")
  }
  if (typeof result.isCatalogRelated !== "boolean") {
    throw new Error("The AI assistant returned an invalid response.")
  }

  const recommendedIds = new Set(result.recommendedProductIds ?? [])
  const recommendedProducts = result.isCatalogRelated
    ? catalogProducts
        .filter((product) => recommendedIds.has(String(product.id)))
        .slice(0, 3)
    : []

  const assistantReply = {
    reply: result.reply,
    isCatalogRelated: result.isCatalogRelated,
    recommendedProducts,
    searchTerm,
  } satisfies ShoppingAssistantReply

  if (cacheKey) {
    cacheAssistantResponse(cacheKey, {
      reply: assistantReply.reply,
      isCatalogRelated: assistantReply.isCatalogRelated,
      recommendedProductIds: recommendedProducts.map((product) =>
        String(product.id)
      ),
    })
  }

  return assistantReply
}
