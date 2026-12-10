import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"

import { Button } from "../ui/button"
import { Check, LoaderIcon, QrCode, ShieldCheck } from "lucide-react"
import { Field, FieldError, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"

import { z } from "zod"
import { paymentSchema } from "@/types/paymentSchema"
import { submitManualPayment } from "@/api/orders"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import axios from "axios"
import { useState } from "react"
import { getPaymentQRSection } from "@/api/cms.qr"

const KpayLogo = "/payments/kpay.png"
const WavepayLogo = "/payments/WavePay.png"


type CheckoutFormValues = z.input<typeof paymentSchema>

type RePaymentProps = {
  orderId: string
}

const getApiErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message
  }
  return error instanceof Error ? error.message : "Something went wrong."
}

const RePayment = ({ orderId }: RePaymentProps) => {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: paymentQR } = useQuery({
    queryKey: ["payment-qr"],
    queryFn: async () => {
      const response = await getPaymentQRSection()
      return response.data.sections
    }})


  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      providerCode: "KBZ_PAY",
      transactionReference: "",
      image: null,
    },
  })

  const selectedProvider = watch("providerCode")

  const paymentMutation = useMutation({
    mutationFn: (payload: {
      providerCode: "KBZ_PAY" | "WAVE_MONEY"
      transactionReference: string
      image: File
    }) =>
      submitManualPayment(orderId, payload).then((response) => {
        if (response.success === false) {
          throw new Error(response.message ?? "Could not submit the payment.")
        }
        return response
      }),
    onSuccess: async (response) => {
      toast.success(response.message ?? "Repayment submitted successfully.")
      reset()
      setOpen(false)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["order", orderId] }),
        queryClient.invalidateQueries({
          queryKey: ["order-payment", orderId],
        }),
      ])
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const onSubmit = (data: CheckoutFormValues) => {
    if (!(data.image instanceof File)) return

    paymentMutation.mutate({
      providerCode: data.providerCode,
      transactionReference: data.transactionReference,
      image: data.image,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            size="lg"
            className="mt-5 w-full shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
          >
            Re-Payment
          </Button>
        }
      />

      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border border-white/40 bg-background/80 shadow-2xl backdrop-blur-2xl sm:max-w-2xl dark:border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Re-Payment
          </DialogTitle>

          <DialogDescription>
            Please scan the QR code below to make your payment. After
            completing the payment, enter the transaction reference and upload
            a screenshot of your payment for verification.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 py-4">
            {/* Payment Provider */}
            <div className="space-y-2">
              <span className="text-sm font-medium">
                Choose how to pay
              </span>

              <div
                className="grid gap-3 sm:grid-cols-2"
                role="group"
                aria-label="Payment provider"
              >
                {(
                  [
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
                ).map((provider) => {
                  const selected = selectedProvider === provider.code

                  return (
                    <button
                      key={provider.code}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setValue("providerCode", provider.code, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className={`relative flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                        selected
                          ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                          : "border-border bg-card/60 hover:border-primary/40"
                      }`}
                    >
                      <img
                        src={provider.logo}
                        alt={`${provider.name} logo`}
                        className="h-12 w-12 rounded-xl object-contain"
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          {provider.name}
                        </span>

                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {provider.detail}
                        </span>
                      </span>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30"
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {errors.providerCode && (
                <p className="text-sm text-destructive">
                  {errors.providerCode.message}
                </p>
              )}
            </div>

            {/* QR Code */}
            {
              paymentQR && paymentQR.length > 0 ? (
 <div className="grid gap-4 rounded-2xl border border-primary/10 bg-linear-to-br from-primary/5 via-background to-violet-500/5 p-4 sm:grid-cols-[180px_1fr] sm:items-center">
              <div className="relative mx-auto w-full max-w-44 overflow-hidden rounded-xl border bg-white p-2 shadow-sm">
                <img
                  src={selectedProvider === "KBZ_PAY" ? paymentQR[0].imageUrl : paymentQR[1].imageUrl}
                  alt="Payment QR code"
                  className="h-auto w-full"
                />

              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <QrCode className="h-4 w-4 text-primary" />

                  Scan to pay with{" "}
                  {selectedProvider === "KBZ_PAY"
                    ? "KBZ Pay"
                    : "Wave Pay"}
                </div>

                <p className="text-sm text-muted-foreground">
                  Scan the QR, then enter the transaction reference and
                  upload your payment screenshot below.
                </p>
              </div>
            </div>
              ) : (
                <>
                  <LoaderIcon width={4} height={4} />
                </>
              )
            }

           

            {/* Transaction Reference */}
            <Field>
              <FieldLabel htmlFor="transactionReference">
                Transaction reference
              </FieldLabel>

              <Input
                id="transactionReference"
                type="text"
                placeholder="Enter your transaction reference"
                aria-invalid={!!errors.transactionReference}
                {...register("transactionReference")}
              />

              {errors.transactionReference && (
                <FieldError
                  errors={[errors.transactionReference]}
                />
              )}
            </Field>

            {/* Payment Screenshot */}
            <Field>
              <FieldLabel htmlFor="image">
                Payment screenshot
              </FieldLabel>

              <Input
                id="image"
                type="file"
                accept="image/*"
                aria-invalid={!!errors.image}
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null

                  setValue("image", file, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }}
                className="h-auto rounded-xl border-white/40 bg-white/30 py-2 pl-3 backdrop-blur-xl file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary dark:border-white/10 dark:bg-white/5"
              />

              {errors.image && (
                <FieldError errors={[errors.image]} />
              )}
            </Field>
          </div>

          <DialogFooter className="gap-2">
            <DialogClose render={ <Button type="button" variant="outline">
                Cancel
              </Button>} />

            <Button
              type="submit"
              className="gap-2"
              disabled={paymentMutation.isPending}
            >
              <ShieldCheck className="h-4 w-4" />
              {paymentMutation.isPending
                ? "Submitting..."
                : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default RePayment