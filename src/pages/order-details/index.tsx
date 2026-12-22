import {
  getOrderDetail,
  getOrderPaymentDetails,
} from "./api/order-details"
import RePayment from "./components/RePayment"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  ExternalLink,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  UserRound,
} from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router-dom"

const formatAmount = (amount: string | number) =>
  `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(amount))} Ks`

const formatDate = (date: string | null) => {
  if (!date) return "Not available"
  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return "Not available"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate)
}

const statusClassName = (status: string) => {
  switch (status.toUpperCase()) {
    case "PAID":
    case "DELIVERED":
      return "bg-green-600 text-white"
    case "SHIPPED":
    case "CONFIRMED":
      return "bg-blue-600 text-white"
    case "PROCESSING":
    case "UNDER_REVIEW":
      return "bg-violet-600 text-white"
    case "REJECTED":
    case "CANCELLED":
      return "bg-destructive text-white"
    default:
      return "bg-amber-500 text-white"
  }
}

const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClassName(status)}`}
  >
    {status.replaceAll("_", " ")}
  </span>
)

const OrderDetailsSkeleton = () => (
  <main className="relative mt-20 min-h-screen px-4 py-8 sm:px-6 lg:px-10">
    <div className="mx-auto max-w-6xl space-y-6">
      <Skeleton className="h-8 w-36" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-5 w-48" />
        </div>
        <Skeleton className="h-7 w-28 rounded-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      </div>
    </div>
  </main>
)

const OrderDetailsPage = () => {
  const { id = "" } = useParams()
  const [showAllPaymentAttempts, setShowAllPaymentAttempts] = useState(false)
  const [expandedPaymentAttempts, setExpandedPaymentAttempts] = useState<
    Record<string, boolean>
  >({})
  const orderQuery = useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrderDetail(id),
    enabled: Boolean(id),
  })
  const paymentQuery = useQuery({
    queryKey: ["order-payment", id],
    queryFn: () => getOrderPaymentDetails(id),
    enabled: Boolean(id),
  })

  if (orderQuery.isPending) return <OrderDetailsSkeleton />

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <main className="mt-20 flex min-h-[60vh] items-center justify-center px-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="items-center text-center">
            <CircleAlert className="size-10 text-destructive" />
            <CardTitle>Unable to load order details</CardTitle>
            <CardDescription>
              Check your connection and try again.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void orderQuery.refetch()}
              disabled={orderQuery.isFetching}
            >
              <RefreshCw
                className={orderQuery.isFetching ? "animate-spin" : ""}
              />
              Retry
            </Button>
            <Link to="/order" className={buttonVariants()}>
              Back to orders
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  const order = orderQuery.data
  const paymentAttempts =
    paymentQuery.data?.paymentAttempts ?? order.payment.attempts
  const visiblePaymentAttempts = showAllPaymentAttempts
    ? paymentAttempts
    : paymentAttempts.slice(0, 2)

  const isEligibleForRepayment =
    order.status === "PENDING" &&
    paymentAttempts.length > 0 &&
    paymentAttempts.every((attempt) => attempt.status === "REJECTED")
  return (
    <main className="relative mt-20 min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-20 left-[8%] size-80 rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute top-1/3 right-0 size-96 rounded-full bg-primary/15 blur-[140px]" />
      </div>

      <div className="mx-auto max-w-6xl">
        <Link
          to="/order"
          className={buttonVariants({
            variant: "ghost",
            className: "mb-6 gap-2 pl-0",
          })}
        >
          <ArrowLeft />
          Back to orders
        </Link>

        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Package className="size-4" />
              Order details
            </p>
            <h1 className="break-all text-2xl font-bold tracking-tight sm:text-3xl">
              {order.orderNumber.slice(0,7)}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" />
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Items ordered</CardTitle>
                <CardDescription>
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <Link
                      to={`/products/${item.productId}`}
                      className="size-20 shrink-0 overflow-hidden rounded-xl border bg-muted"
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Package className="m-auto size-8 text-muted-foreground" />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-semibold hover:text-primary hover:underline"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground">
                        SKU: {item.sku || "—"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatAmount(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold">
                      {formatAmount(item.subtotal)}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between gap-3 font-semibold">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatAmount(order.summary.totalAmount)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer & shipping</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 text-sm">
                <div className="flex gap-3">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="font-medium">{order.customer.name}</p>
                    <p className="break-all text-muted-foreground">
                      {order.customer.email}
                    </p>
                    <p className="text-muted-foreground">
                      {order.customer.phone}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{order.shipping.name}</p>
                    <p className="text-muted-foreground">
                      {order.shipping.phone}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {order.shipping.address}
                  </p>
                </div>
                {order.note && (
                  <div className="border-t pt-4">
                    <p className="font-medium">Order note</p>
                    <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                      {order.note}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment attempts</CardTitle>
                <CardDescription>
                  {paymentAttempts.length}{" "}
                  {paymentAttempts.length === 1 ? "attempt" : "attempts"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {paymentQuery.isError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
                  >
                    <p className="text-destructive">
                      Could not load the latest payment details.
                    </p>
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto p-0"
                      onClick={() => void paymentQuery.refetch()}
                      disabled={paymentQuery.isFetching}
                    >
                      Retry
                    </Button>
                  </div>
                )}
                {paymentQuery.isPending && !paymentQuery.isError ? (
                  <div className="space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : paymentAttempts.length > 0 ? (
                  <>
                    {visiblePaymentAttempts.map((attempt) => {
                      const detailsOpen =
                        expandedPaymentAttempts[attempt.id] ?? false
                      const detailsId = `payment-attempt-details-${attempt.id}`

                      return (
                        <div
                          key={attempt.id}
                          className="space-y-3 rounded-xl border bg-background/70 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold">
                              {attempt.method.replaceAll("_", " ")}
                            </span>
                            <StatusBadge status={attempt.status} />
                          </div>
                          <p className="text-sm">
                            {formatAmount(attempt.amount)}{" "}
                            {"currency" in attempt ? attempt.currency : ""}
                          </p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-auto px-0"
                            aria-expanded={detailsOpen}
                            aria-controls={detailsId}
                            onClick={() =>
                              setExpandedPaymentAttempts((expanded) => ({
                                ...expanded,
                                [attempt.id]: !detailsOpen,
                              }))
                            }
                          >
                            {detailsOpen ? (
                              <>
                                Hide details
                                <ChevronUp className="size-4" />
                              </>
                            ) : (
                              <>
                                See details
                                <ChevronDown className="size-4" />
                              </>
                            )}
                          </Button>
                          {detailsOpen && (
                            <div
                              id={detailsId}
                              className="space-y-3 border-t pt-3"
                            >
                              {"providerCode" in attempt &&
                                attempt.providerCode && (
                                  <p className="text-xs text-muted-foreground">
                                    Provider:{" "}
                                    {attempt.providerCode.replaceAll("_", " ")}
                                  </p>
                                )}
                              {attempt.transactionReference && (
                                <p className="break-all text-xs text-muted-foreground">
                                  Reference: {attempt.transactionReference}
                                </p>
                              )}
                              {"rejectionReason" in attempt &&
                                attempt.rejectionReason && (
                                  <p className="rounded-md bg-destructive/5 p-2 text-sm text-destructive">
                                    Rejection reason: {attempt.rejectionReason}
                                  </p>
                                )}
                              <div className="grid gap-1 text-xs text-muted-foreground">
                                <p>
                                  Submitted:{" "}
                                  {formatDate(
                                    attempt.submittedAt ?? attempt.createdAt
                                  )}
                                </p>
                                <p>Reviewed: {formatDate(attempt.reviewedAt)}</p>
                                <p>Paid: {formatDate(attempt.paidAt)}</p>
                              </div>
                              {attempt.proofUrl && (
                                <a
                                  href={attempt.proofUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group block overflow-hidden rounded-lg border bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                  aria-label="View full payment screenshot in a new tab"
                                >
                                  <img
                                    src={attempt.proofUrl}
                                    alt="Payment screenshot"
                                    loading="lazy"
                                    className="max-h-80 w-full object-contain transition-transform group-hover:scale-[1.02]"
                                  />
                                  <span className="flex items-center justify-center gap-1.5 border-t bg-background px-3 py-2 text-sm font-medium text-primary">
                                    View full payment screenshot
                                    <ExternalLink className="size-3.5" />
                                  </span>
                                </a>
                              )}
                            </div>
                          )}
                          {attempt.id === paymentAttempts[0]?.id &&
                            isEligibleForRepayment && (
                              <RePayment orderId={order.id} />
                            )}
                        </div>
                      )
                    })}
                    {paymentAttempts.length > 2 && (
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto px-0"
                        onClick={() =>
                          setShowAllPaymentAttempts((showAll) => !showAll)
                        }
                      >
                        {showAllPaymentAttempts
                          ? "See less"
                          : `See more (${paymentAttempts.length - 2})`}
                      </Button>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No payment attempts recorded.
                  </p>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default OrderDetailsPage
