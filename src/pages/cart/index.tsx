import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AnimatePresence, motion } from "motion/react"
import axios from "axios"
import type * as z from "zod"
import {
  ArrowLeft,
  Check,
  Loader2,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getPaymentQRSection } from "@/api/cms.qr"
import {
  submitManualPayment,
  type ManualPaymentPayload,
} from "@/api/payments"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getAddToCartItems, type getAddToCartItemsProps } from "./api/addToCart"
import {
  deleteAddToCart,
  deleteAddToCartById,
  updateQuantity,
  type createAddToCartProps,
} from "./api/addToCart"
import { createOrder, type CreateOrderPayload } from "./api/checkout"
import { orderCheckoutSchema } from "./types/orderSchema"

const KpayLogo = "/payments/kpay.png"
const WavepayLogo = "/payments/WavePay.png"

const PAYMENT_PROVIDERS = [
  {
    code: "KBZ_PAY",
    name: "KBZ Pay",
    detail: "Pay with KBZPay",
    logo: KpayLogo,
  },
  {
    code: "WAVE_MONEY",
    name: "Wave Pay",
    detail: "Pay with Wave Money",
    logo: WavepayLogo,
  },
] as const

type CheckoutPayload = {
  order: CreateOrderPayload
  manualPayment: ManualPaymentPayload
  existingOrderId?: string
}

type CheckoutFormValues = z.input<typeof orderCheckoutSchema>

class ManualPaymentSubmissionError extends Error {
  readonly orderId: string

  constructor(orderId: string, message: string, cause: unknown) {
    super(message, { cause })
    this.orderId = orderId
  }
}

const getApiErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message
  }
  return error instanceof Error ? error.message : "Something went wrong."
}

const fieldInputClass =
  "h-11 rounded-xl border-border bg-background px-3.5 text-sm shadow-none"

const AddToCart = () => {
  const queryClient = useQueryClient()
  const [subtotal, setSubtotal] = useState(0)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [pendingManualOrderId, setPendingManualOrderId] = useState<
    string | null
  >(null)
  const paymentImageInputRef = useRef<HTMLInputElement>(null)

  const form = useForm({
    defaultValues: {
      shippingName: "",
      shippingPhone: "",
      shippingAddress: "",
      note: "",
      providerCode: "KBZ_PAY",
      transactionReference: "",
      image: null,
    } as CheckoutFormValues,
    validators: {
      onSubmit: orderCheckoutSchema,
    },
    onSubmit: async ({ value }) => {
      if (!(value.image instanceof File)) {
        return
      }

      checkoutMutation.mutate({
        order: {
          paymentMethod: "MANUAL",
          shippingName: value.shippingName.trim(),
          shippingPhone: value.shippingPhone.trim(),
          shippingAddress: value.shippingAddress.trim(),
          note: value.note.trim(),
          items: (data ?? []).map(({ productId, quantity }) => ({
            productId,
            quantity,
          })),
        },
        manualPayment: {
          providerCode: value.providerCode,
          transactionReference: value.transactionReference.trim(),
          image: value.image,
        },
        existingOrderId: pendingManualOrderId ?? undefined,
      })
    },
  })

  // get all data
  const getData = async () => {
    const response = await getAddToCartItems()
    setSubtotal(response.data.subtotal)
    return response.data.items
  }

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["addToCart"],
    queryFn: getData,
  })

  // clear all data
  const clearCart = async () => {
    try {
      const response = await deleteAddToCart()
      if (response.success) {
        toast.success("Cart cleared")
      } else {
        throw new Error("Could not clear the cart")
      }
    } catch (err) {
      toast.error("Could not clear the cart. Please try again.")
      console.error(err)
    }
  }

  // clear by id
  const clearCartById = async (id: string) => {
    try {
      setRemovingId(id)
      const response = await deleteAddToCartById(id)
      if (response.success) {
        toast.success("Item removed from cart")
      } else {
        throw new Error("Could not remove the item")
      }
    } catch (err) {
      toast.error("Could not remove the item. Please try again.")
      console.error(err)
    } finally {
      setRemovingId(null)
    }
  }

  const updateQty = async (payload: createAddToCartProps) => {
    try {
      const response = await updateQuantity(payload)
      if (!response.success) {
        throw new Error("Could not update quantity")
      }
    } catch (err) {
      toast.error("Could not update the quantity. Please try again.")
      console.error(err)
    }
  }

  const { data: paymentQR } = useQuery({
    queryKey: ["payment-qr"],
    queryFn: async () => {
      const response = await getPaymentQRSection()
      return response.data.sections
    },
  })

  const mutationAll = useMutation({
    mutationFn: clearCart,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["addToCart"],
      })
    },
  })

  const mutationById = useMutation({
    mutationFn: (id: string) => clearCartById(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["addToCart"],
      })
    },
  })

  const mutationQty = useMutation({
    mutationFn: (payload: createAddToCartProps) => updateQty(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["addToCart"],
      })
    },
  })

  const checkoutMutation = useMutation({
    mutationFn: async ({
      order,
      manualPayment,
      existingOrderId,
    }: CheckoutPayload) => {
      let orderId = existingOrderId
      if (!orderId) {
        const response = await createOrder(order)
        if (response.success === false) {
          throw new Error(response.message ?? "Could not create the order.")
        }

        orderId =
          response.orderId ?? response.data?.orderId ?? response.data?.id
        if (!orderId) {
          throw new Error("The order response did not include an order ID.")
        }
      }

      if (manualPayment) {
        try {
          const paymentResponse = await submitManualPayment(
            orderId,
            manualPayment
          )
          if (paymentResponse.success === false) {
            throw new Error(
              paymentResponse.message ?? "Could not submit the payment."
            )
          }
        } catch (error) {
          throw new ManualPaymentSubmissionError(
            orderId,
            `Order ${orderId} was created, but payment submission failed: ${getApiErrorMessage(error)}`,
            error
          )
        }
      }

      let cartCleared = false
      let cartClearError: string | undefined
      try {
        const clearResponse = await deleteAddToCart()
        if (clearResponse.success) {
          cartCleared = true
        } else {
          cartClearError =
            clearResponse.message ?? "The cart could not be cleared."
        }
      } catch (error) {
        cartClearError = getApiErrorMessage(error)
      }

      return { orderId, cartCleared, cartClearError }
    },

    onSuccess: async ({ cartCleared, cartClearError }) => {
      toast.success("Order placed successfully")
      if (!cartCleared) {
        toast.error(
          `Order was placed, but the cart could not be cleared: ${cartClearError ?? "Please clear it manually."}`
        )
      }
      setPendingManualOrderId(null)
      setIsCheckoutOpen(false)
      form.reset()
      if (paymentImageInputRef.current) {
        paymentImageInputRef.current.value = ""
      }
      await queryClient.invalidateQueries({ queryKey: ["addToCart"] })
    },
    onError: (error) => {
      if (error instanceof ManualPaymentSubmissionError) {
        setPendingManualOrderId(error.orderId)
      }
      toast.error(getApiErrorMessage(error))
    },
  })

  const handleCheckout = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    void form.handleSubmit()
  }

  if (isPending) {
    return (
      <section className="wrap pt-6 pb-16" aria-label="Loading cart">
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="mt-5 h-10 w-52 rounded-xl" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <Skeleton className="size-24 shrink-0 rounded-xl sm:size-28" />
                <div className="flex flex-1 flex-col justify-between py-1">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-2/3 rounded-full" />
                    <Skeleton className="h-4 w-1/4 rounded-full" />
                  </div>
                  <Skeleton className="h-10 w-32 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-fit space-y-5 rounded-2xl border border-border bg-card p-6">
            <Skeleton className="h-7 w-1/2 rounded-lg" />
            <Skeleton className="h-5 w-full rounded-full" />
            <Skeleton className="h-5 w-full rounded-full" />
            <Skeleton className="h-5 w-full rounded-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        </div>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="wrap flex min-h-[55vh] flex-col items-center justify-center gap-4 text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight">
          We couldn't load your cart
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Something went wrong while fetching your shopping bag. Please check
          your connection and try again.
        </p>
        <Button onClick={() => void refetch()} className="rounded-full px-5">
          Try again
        </Button>
      </section>
    )
  }

  const cartItems: getAddToCartItemsProps[] = data ?? []

  return (
    <section className="wrap pt-6 pb-10 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">Cart</li>
        </ol>
      </nav>

      {cartItems.length === 0 ? (
        <div className="surface-card mx-auto mt-10 flex max-w-2xl flex-col items-center gap-5 px-6 py-16 text-center sm:py-20">
          <span className="flex size-20 items-center justify-center rounded-full bg-primary/8 text-primary">
            <ShoppingBag className="size-9" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow">Shopping bag</p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Your cart is empty
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
              Looks like you haven't added anything yet. Explore the catalogue
              and find something you love.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              render={<Link to="/products" />}
              nativeButton={false}
              className="h-12 rounded-full px-6 text-[15px]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Continue shopping
            </Button>
            <Link
              to="/products?hasDiscount=true"
              className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-[15px] font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Browse deals
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Heading */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Shopping bag</p>
              <h1 className="mt-2 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-4xl">
                Your cart
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {cartItems.length} {cartItems.length === 1 ? "item" : "items"}{" "}
                in your cart
              </p>
            </div>

            <Button
              type="button"
              onClick={() => mutationAll.mutate()}
              variant="ghost"
              className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              disabled={mutationAll.isPending}
            >
              {mutationAll.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              Clear cart
            </Button>
          </div>

          <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            {/* Cart items */}
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {cartItems.map((item) => {
                  const lineTotal = item.currentUnitPrice * item.quantity
                  const isUpdating =
                    mutationQty.isPending || mutationById.isPending

                  return (
                    <motion.article
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        x: 40,
                        transition: { duration: 0.2 },
                      }}
                      transition={{ duration: 0.3, layout: { duration: 0.25 } }}
                      className="group relative rounded-2xl border border-border bg-card p-3.5 transition-colors hover:border-border sm:p-4"
                    >
                      <div className="flex gap-4">
                        <Link
                          to={`/products/${item.productId}`}
                          className="block size-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:size-28"
                          aria-label={item.name}
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                to={`/products/${item.productId}`}
                                className="line-clamp-2 text-[15px] leading-snug font-semibold text-foreground transition-colors hover:text-primary sm:text-base"
                              >
                                {item.name}
                              </Link>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {formatPrice(item.currentUnitPrice)} each
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                mutationById.mutate(item.productId)
                              }
                              disabled={isUpdating}
                              aria-label={`Remove ${item.name} from cart`}
                              title="Remove item"
                              className="-mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                            >
                              {removingId === item.productId ? (
                                <Loader2
                                  className="size-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Trash2 className="size-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                            {/* Quantity */}
                            <div className="flex h-10 items-center rounded-full border border-border bg-background p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  mutationQty.mutate({
                                    productId: item.productId,
                                    quantity: item.quantity - 1,
                                  })
                                }
                                disabled={isUpdating || item.quantity <= 1}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
                              >
                                <Minus className="size-3.5" aria-hidden="true" />
                              </button>
                              <span
                                aria-live="polite"
                                className="w-8 text-center text-sm font-bold tabular-nums"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  mutationQty.mutate({
                                    productId: item.productId,
                                    quantity: item.quantity + 1,
                                  })
                                }
                                disabled={isUpdating}
                                aria-label={`Increase quantity for ${item.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
                              >
                                <Plus className="size-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <p className="text-base font-bold tracking-tight text-ink sm:text-lg">
                              {formatPrice(lineTotal)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </AnimatePresence>

              <Link
                to="/products"
                className="group inline-flex items-center gap-2 px-1 pt-2 text-sm font-semibold text-primary"
              >
                <ArrowLeft
                  className="size-4 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                Continue shopping
              </Link>
            </div>

            {/* Order summary */}
            <aside aria-label="Order summary" className="lg:sticky lg:top-24">
              <div className="surface-card overflow-hidden">
                <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <ShoppingBag className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-tight">
                      Order summary
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Everything in your shopping bag
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-foreground">
                        {formatPrice(subtotal)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <dt>Delivery</dt>
                      <dd className="font-medium text-success">Free</dd>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <dt>Tax</dt>
                      <dd className="font-medium text-foreground">Included</dd>
                    </div>
                  </dl>

                  <div className="flex items-baseline justify-between border-t border-border pt-4">
                    <span className="text-base font-semibold">Total</span>
                    <span className="font-display text-xl font-extrabold tracking-tight">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <Dialog
                    open={isCheckoutOpen}
                    onOpenChange={setIsCheckoutOpen}
                  >
                    <DialogTrigger
                      render={
                        <Button
                          size="lg"
                          className="h-12 w-full rounded-full text-[15px] font-semibold shadow-sm shadow-primary/20"
                        >
                          Proceed to checkout
                        </Button>
                      }
                    />

                    <DialogContent className="max-h-[90dvh] gap-0 overflow-y-auto rounded-3xl border-border bg-card p-0 shadow-2xl sm:max-w-2xl">
                      <DialogHeader className="border-b border-border px-6 py-5">
                        <DialogTitle className="font-display text-2xl font-bold tracking-tight">
                          Checkout
                        </DialogTitle>
                        <DialogDescription>
                          Complete your details and confirm your payment to
                          place the order.
                        </DialogDescription>
                      </DialogHeader>

                      <form onSubmit={handleCheckout} className="px-6 py-5">
                        <div className="space-y-5">
                          {pendingManualOrderId && (
                            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
                              Order {pendingManualOrderId} already exists.
                              Submitting again will retry its payment, not
                              create another order.
                            </p>
                          )}

                          <div>
                            <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                              Delivery details
                            </p>
                            <div className="space-y-4">
                              <div className="grid gap-4 sm:grid-cols-2">
                                <form.Field name="shippingName">
                                  {(field) => (
                                    <Field>
                                      <FieldLabel htmlFor={field.name}>
                                        Your name
                                      </FieldLabel>
                                      <Input
                                        id={field.name}
                                        name={field.name}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                          field.handleChange(event.target.value)
                                        }
                                        placeholder="Your name"
                                        aria-invalid={
                                          field.state.meta.errors.length > 0
                                        }
                                        className={fieldInputClass}
                                      />
                                      <FieldError
                                        errors={field.state.meta.errors}
                                      />
                                    </Field>
                                  )}
                                </form.Field>

                                <form.Field name="shippingPhone">
                                  {(field) => (
                                    <Field>
                                      <FieldLabel htmlFor={field.name}>
                                        Phone number
                                      </FieldLabel>
                                      <Input
                                        id={field.name}
                                        name={field.name}
                                        type="number"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                          field.handleChange(event.target.value)
                                        }
                                        placeholder="09 123 456 789"
                                        aria-invalid={
                                          field.state.meta.errors.length > 0
                                        }
                                        className={fieldInputClass}
                                      />
                                      <FieldError
                                        errors={field.state.meta.errors}
                                      />
                                    </Field>
                                  )}
                                </form.Field>
                              </div>

                              <form.Field name="shippingAddress">
                                {(field) => (
                                  <Field>
                                    <FieldLabel htmlFor={field.name}>
                                      Delivery address
                                    </FieldLabel>
                                    <Textarea
                                      id={field.name}
                                      name={field.name}
                                      value={field.state.value}
                                      onBlur={field.handleBlur}
                                      onChange={(event) =>
                                        field.handleChange(event.target.value)
                                      }
                                      placeholder="No. 12, Main Street, Yangon"
                                      aria-invalid={
                                        field.state.meta.errors.length > 0
                                      }
                                      className="min-h-24 resize-none rounded-xl border-border bg-background"
                                    />
                                    <FieldError
                                      errors={field.state.meta.errors}
                                    />
                                  </Field>
                                )}
                              </form.Field>

                              <form.Field name="note">
                                {(field) => (
                                  <Field>
                                    <FieldLabel htmlFor={field.name}>
                                      Order note{" "}
                                      <span className="font-normal text-muted-foreground">
                                        (optional)
                                      </span>
                                    </FieldLabel>
                                    <Textarea
                                      id={field.name}
                                      name={field.name}
                                      value={field.state.value}
                                      onBlur={field.handleBlur}
                                      onChange={(event) =>
                                        field.handleChange(event.target.value)
                                      }
                                      placeholder="Any delivery instructions?"
                                      aria-invalid={
                                        field.state.meta.errors.length > 0
                                      }
                                      className="min-h-20 resize-none rounded-xl border-border bg-background"
                                    />
                                    <FieldError
                                      errors={field.state.meta.errors}
                                    />
                                  </Field>
                                )}
                              </form.Field>
                            </div>
                          </div>

                          {/* Payment */}
                          <div className="border-t border-border pt-5">
                            <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                              Payment method
                            </p>

                            <form.Field name="providerCode">
                              {(field) => (
                                <div
                                  role="group"
                                  aria-label="Payment provider"
                                >
                                  <div className="grid gap-3 sm:grid-cols-2">
                                    {PAYMENT_PROVIDERS.map((provider) => {
                                      const selected =
                                        field.state.value === provider.code
                                      return (
                                        <button
                                          key={provider.code}
                                          type="button"
                                          aria-pressed={selected}
                                          onClick={() =>
                                            field.handleChange(provider.code)
                                          }
                                          className={cn(
                                            "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200",
                                            selected
                                              ? "border-primary bg-primary/5 ring-2 ring-primary/15"
                                              : "border-border bg-background hover:border-primary/40"
                                          )}
                                        >
                                          <img
                                            src={provider.logo}
                                            alt={`${provider.name} logo`}
                                            className="size-11 shrink-0 rounded-xl bg-white object-contain p-1"
                                          />
                                          <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold">
                                              {provider.name}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-muted-foreground">
                                              {provider.detail}
                                            </span>
                                          </span>
                                          <span
                                            className={cn(
                                              "flex size-5 shrink-0 items-center justify-center rounded-full border",
                                              selected
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-muted-foreground/30"
                                            )}
                                          >
                                            {selected && (
                                              <Check
                                                className="size-3"
                                                aria-hidden="true"
                                              />
                                            )}
                                          </span>
                                        </button>
                                      )
                                    })}
                                  </div>
                                  <FieldError
                                    errors={field.state.meta.errors}
                                  />
                                </div>
                              )}
                            </form.Field>

                            <form.Subscribe
                              selector={(state) => state.values.providerCode}
                            >
                              {(selectedProvider) => {
                                const providerName =
                                  selectedProvider === "KBZ_PAY"
                                    ? "KBZ Pay"
                                    : "Wave Pay"
                                const qrImage =
                                  selectedProvider === "KBZ_PAY"
                                    ? paymentQR?.[0]?.imageUrl
                                    : paymentQR?.[1]?.imageUrl

                                return (
                                  <div className="mt-4 grid gap-4 rounded-2xl border border-border bg-background p-4 sm:grid-cols-[150px_1fr] sm:items-center">
                                    {qrImage ? (
                                      <div className="mx-auto w-full max-w-40 overflow-hidden rounded-xl border border-border bg-white p-2 shadow-sm">
                                        <img
                                          src={qrImage}
                                          alt={`${providerName} payment QR code`}
                                          className="h-auto w-full"
                                        />
                                      </div>
                                    ) : (
                                      <div className="mx-auto flex aspect-square w-full max-w-36 items-center justify-center rounded-xl border border-dashed border-border bg-card text-muted-foreground">
                                        <QrCode
                                          className="size-10"
                                          aria-hidden="true"
                                        />
                                      </div>
                                    )}

                                    <div className="space-y-1.5">
                                      <p className="flex items-center gap-2 text-sm font-semibold">
                                        <QrCode
                                          className="size-4 text-primary"
                                          aria-hidden="true"
                                        />
                                        Scan to pay with {providerName}
                                      </p>
                                      <p className="text-sm leading-relaxed text-muted-foreground">
                                        Scan the QR, then enter the transaction
                                        reference and upload your payment
                                        screenshot below.
                                      </p>
                                    </div>
                                  </div>
                                )
                              }}
                            </form.Subscribe>

                            <div className="mt-4 space-y-4">
                              <form.Field name="transactionReference">
                                {(field) => (
                                  <Field>
                                    <FieldLabel htmlFor={field.name}>
                                      Transaction reference
                                    </FieldLabel>
                                    <Input
                                      id={field.name}
                                      name={field.name}
                                      type="number"
                                      value={field.state.value}
                                      onBlur={field.handleBlur}
                                      onChange={(event) =>
                                        field.handleChange(event.target.value)
                                      }
                                      placeholder="Enter your transaction reference"
                                      aria-invalid={
                                        field.state.meta.errors.length > 0
                                      }
                                      className={fieldInputClass}
                                    />
                                    <FieldError
                                      errors={field.state.meta.errors}
                                    />
                                  </Field>
                                )}
                              </form.Field>

                              <form.Field name="image">
                                {(field) => (
                                  <Field>
                                    <FieldLabel htmlFor={field.name}>
                                      Payment screenshot
                                    </FieldLabel>
                                    <label
                                      htmlFor={field.name}
                                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                                    >
                                      <Upload
                                        className="size-4 shrink-0 text-primary"
                                        aria-hidden="true"
                                      />
                                      <span className="truncate">
                                        {field.state.value instanceof File
                                          ? field.state.value.name
                                          : "Choose an image of your payment receipt"}
                                      </span>
                                    </label>
                                    <Input
                                      ref={paymentImageInputRef}
                                      id={field.name}
                                      name={field.name}
                                      type="file"
                                      accept="image/*"
                                      onBlur={field.handleBlur}
                                      onChange={(event) =>
                                        field.handleChange(
                                          event.currentTarget.files?.[0] ?? null
                                        )
                                      }
                                      aria-invalid={
                                        field.state.meta.errors.length > 0
                                      }
                                      className="sr-only h-px w-px opacity-0"
                                    />
                                    <FieldError
                                      errors={field.state.meta.errors}
                                    />
                                  </Field>
                                )}
                              </form.Field>
                            </div>
                          </div>
                        </div>

                        <DialogFooter className="mt-6 gap-2 border-t border-border pt-5 sm:justify-end">
                          <DialogClose
                            render={
                              <Button type="button" variant="outline">
                                Cancel
                              </Button>
                            }
                          />

                          <Button
                            type="submit"
                            disabled={checkoutMutation.isPending}
                            className="min-w-36 rounded-full px-5"
                          >
                            {checkoutMutation.isPending ? (
                              <Loader2
                                className="size-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <ShieldCheck
                                className="size-4"
                                aria-hidden="true"
                              />
                            )}
                            {checkoutMutation.isPending
                              ? "Submitting..."
                              : "Confirm order"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>

                  <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                    <ShieldCheck
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Secure checkout. Pay by KBZPay or WavePay and upload your
                    payment receipt.
                  </p>

                  <div className="flex items-center justify-center gap-2 border-t border-border pt-4">
                    <span className="flex h-8 items-center rounded-lg border border-border bg-white px-2">
                      <img
                        src={KpayLogo}
                        alt="KBZPay"
                        className="h-5 w-auto object-contain"
                      />
                    </span>
                    <span className="flex h-8 items-center rounded-lg border border-border bg-white px-2">
                      <img
                        src={WavepayLogo}
                        alt="WavePay"
                        className="h-5 w-auto object-contain"
                      />
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}

export default AddToCart
