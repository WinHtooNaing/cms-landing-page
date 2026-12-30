const priceFormatter = new Intl.NumberFormat("en-US")

/** "365000" -> "365,000 Ks" */
export const formatPrice = (
  value: number | string | null | undefined,
  currency = "Ks"
) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return `${currency} 0`
  return `${priceFormatter.format(amount)} ${currency}`
}

/**
 * Discount percentages from the API are sometimes rounded floats (12.9) and
 * sometimes missing while originalPrice/price are present. Prefer the real
 * computed saving so badges never overstate a discount.
 */
export const getDiscountPercent = (product: {
  price?: number | string | null
  originalPrice?: number | string | null
  discountPercentage?: number | string | null
}) => {
  const price = Number(product.price)
  const original = Number(product.originalPrice)

  if (Number.isFinite(price) && Number.isFinite(original) && original > price && original > 0) {
    return Math.round(((original - price) / original) * 100)
  }

  const stated = Number(product.discountPercentage)
  return Number.isFinite(stated) && stated > 0 ? Math.floor(stated) : 0
}

export const getSavingAmount = (product: {
  price?: number | string | null
  originalPrice?: number | string | null
}) => {
  const price = Number(product.price)
  const original = Number(product.originalPrice)
  if (!Number.isFinite(price) || !Number.isFinite(original) || original <= price) {
    return 0
  }
  return original - price
}

export const titleCase = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
