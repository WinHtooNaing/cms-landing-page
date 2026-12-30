import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"

import { getOrders } from "./api/orders"
import { Button, buttonVariants } from "@/components/ui/button"

import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  Package,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"

type OrderTab = "ALL" | OrderStatus

const formatDate = (date: string) => {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable"
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate)
}

const formatAmount = (amount: number) =>
  `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)} Ks`

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-600/15",
  CONFIRMED: "bg-blue-50 text-blue-800 ring-blue-600/15",
  PROCESSING: "bg-violet-50 text-violet-800 ring-violet-600/15",
  SHIPPED: "bg-indigo-50 text-indigo-800 ring-indigo-600/15",
  DELIVERED: "bg-emerald-50 text-emerald-800 ring-emerald-600/15",
  CANCELLED: "bg-red-50 text-red-800 ring-red-600/15",
  RETURNED: "bg-slate-100 text-slate-700 ring-slate-600/15",
}

const isOrderStatus = (value: string): value is OrderStatus =>
  Object.prototype.hasOwnProperty.call(STATUS_STYLES, value)

const StatusBadge = ({ status }: { status: string }) => {
  const knownStatus = status.toUpperCase()
  const style = isOrderStatus(knownStatus)
    ? STATUS_STYLES[knownStatus]
    : "bg-muted text-muted-foreground ring-border"

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${style}`}
    >
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  )
}

const tabs: { label: string; value: OrderTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Returned", value: "RETURNED" },
]

const OrderPage = () => {
  const [activeTab, setActiveTab] = useState<OrderTab>("ALL")

  const {
    data: orders,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["order"],
    queryFn: async () => {
      const response = await getOrders()
      return response.data.items
    },
  })

  const orderList = orders ?? []
  const filteredOrders =
    activeTab === "ALL"
      ? orderList
      : orderList.filter((order) => order.status === activeTab)

  return (
    <main className="min-h-[70vh] bg-background px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-5"
        >
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <ShoppingBag className="size-4" aria-hidden="true" />
              My account
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Orders &amp; tracking
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Follow your purchases from checkout to delivery.
            </p>
          </div>

          {!isPending && !isError && (
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <PackageCheck className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-medium text-muted-foreground">
                  Total orders
                </span>
                <span className="block text-xl leading-tight font-bold">
                  {orderList.length}
                </span>
              </span>
            </div>
          )}
        </motion.header>

        {isPending ? (
          <div className="space-y-5" aria-label="Loading orders">
            <div className="flex gap-2 overflow-hidden rounded-2xl border bg-card p-2">
              {Array.from({ length: tabs.length }, (_, index) => (
                <Skeleton key={index} className="h-10 w-24 shrink-0 rounded-xl" />
              ))}
            </div>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>
                <Skeleton className="h-px w-full" />
                <div className="flex items-center gap-4">
                  <Skeleton className="size-14 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <section className="rounded-2xl border bg-card px-6 py-14 text-center shadow-sm">
            <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <CircleAlert className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold">Couldn't load your orders</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Check your connection and try again.
            </p>
            <Button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-5 gap-2"
            >
              <RefreshCw
                className={isFetching ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              Try again
            </Button>
          </section>
        ) : orderList.length === 0 ? (
          <section className="rounded-2xl border bg-card px-6 py-16 text-center shadow-sm">
            <span className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
              <PackageCheck className="size-8" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold">Your next favorite is waiting</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              You haven't placed an order yet. Browse the store and your order
              history will show up here.
            </p>
            <Link
              to="/products"
              className={buttonVariants({
                size: "lg",
                className: "mt-6 gap-2",
              })}
            >
              Explore products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <>
            <div
              role="group"
              aria-label="Filter orders by status"
              className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.value
                const count =
                  tab.value === "ALL"
                    ? orderList.length
                    : orderList.filter((order) => order.status === tab.value)
                        .length

                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tab.value)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors sm:px-4 ${
                      isActive
                        ? "bg-ink text-white shadow-sm"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            <motion.div layout className="space-y-4">
              {filteredOrders.length === 0 ? (
                <section className="rounded-2xl border bg-card px-6 py-12 text-center">
                  <PackageCheck className="mx-auto mb-3 size-10 text-muted-foreground" />
                  <h2 className="font-semibold">
                    No {activeTab.toLowerCase()} orders
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Orders in this status will appear here.
                  </p>
                </section>
              ) : (
                filteredOrders.map((order, index) => (
                  <motion.article
                    layout
                    key={order.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: Math.min(index * 0.04, 0.24),
                    }}
                    className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-shadow hover:shadow-md"
                  >
                    <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                          Order number
                        </p>
                        <h2 className="mt-1 break-all text-base font-bold tracking-tight sm:text-lg">
                          {order.orderNumber}
                        </h2>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays className="size-3.5" aria-hidden="true" />
                          Placed {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </header>

                    <div className="divide-y border-y bg-background/50 px-4 sm:px-6">
                      {order.items.length > 0 ? (
                        order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 py-4 sm:gap-4"
                          >
                            <Link
                              to={`/products/${item.productId}`}
                              aria-label={`View ${item.productName}`}
                              className="grid size-14 shrink-0 place-items-center rounded-xl border bg-card text-primary sm:size-16"
                            >
                              <Package className="size-6" aria-hidden="true" />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${item.productId}`}
                                className="line-clamp-2 text-sm font-semibold transition-colors hover:text-primary sm:text-[15px]"
                              >
                                {item.productName}
                              </Link>
                              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                Qty {item.quantity} <span aria-hidden="true">·</span>{" "}
                                {formatAmount(item.unitPrice)} each
                              </p>
                            </div>
                            <p className="shrink-0 text-right text-sm font-semibold tabular-nums">
                              {formatAmount(item.subtotal)}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="py-4 text-sm text-muted-foreground">
                          Item details are unavailable for this order.
                        </p>
                      )}
                    </div>

                    <footer className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <p className="text-xs text-muted-foreground">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"} in this
                        order
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                        <p className="text-sm text-muted-foreground">
                          Total{" "}
                          <span className="ml-1 text-base font-bold text-foreground tabular-nums">
                            {formatAmount(order.totalAmount)}
                          </span>
                        </p>
                        <Link
                          to={`/order/${order.id}`}
                          className={buttonVariants({
                            size: "sm",
                            className: "gap-2",
                          })}
                        >
                          View order
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </footer>
                  </motion.article>
                ))
              )}
            </motion.div>
          </>
        )}
      </div>
    </main>
  )
}

export default OrderPage
