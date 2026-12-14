import { resendVerificationEmail, verifyEmail } from "@/api/auth"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { resendSchema } from "../types/resendSchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Mail, MailCheck, ShieldAlert } from "lucide-react"
import { motion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import type z from "zod"

type VerifyState = "idle" | "verifying" | "success" | "error"

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const token = searchParams.get("token") ?? ""
  const email =
    (location.state as { email?: string } | null)?.email ??
    searchParams.get("email") ??
    ""

  const [status, setStatus] = useState<VerifyState>("idle")
  const [message, setMessage] = useState("")
  const started = useRef(false)
  const navigate = useNavigate()
  const [resendCooldown, setResendCooldown] = useState(0)

  const runVerification = useCallback(
    async (verifyToken: string) => {
      setStatus("verifying")
      try {
        const response = await verifyEmail(verifyToken)
        if (response.success) {
          setStatus("success")
          setMessage(
            response.data?.message ??
              "Your email has been verified. You can now sign in."
          )
          toast.success("Email verified successfully.")
          navigate("/login")
        } else {
          throw new Error(response.message || "Unable to verify your email")
        }
      } catch (error) {
        setStatus("error")
        setMessage(
          (error as Error).message ||
            "An error occurred while verifying your email"
        )
      }
    },
    [navigate]
  )

  useEffect(() => {
    if (token && !started.current) {
      started.current = true
      void runVerification(token)
    }
  }, [token, runVerification])

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = window.setTimeout(() => {
      setResendCooldown((current) => current - 1)
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  const [isLoading, setIsLoading] = useState(false)
  // resend verification email
  const form = useForm<z.infer<typeof resendSchema>>({
    resolver: zodResolver(resendSchema),
    defaultValues: {
      email,
    },
  })

  useEffect(() => {
    if (email) form.reset({ email })
  }, [email, form])

  const onSubmit = async (data: z.infer<typeof resendSchema>) => {
    if (resendCooldown > 0) return

    try {
      setIsLoading(true)
      const response = await resendVerificationEmail(data.email)
      if (response.success) {
        toast.success("Verification email sent successfully.")
        setResendCooldown(60)
      } else {
        throw new Error(
          response.message || "Failed to send verification email"
        )
      }
    } catch (err) {
      toast.error(
        (err as Error).message ||
          "An error occurred while sending verification email"
      )
    } finally {
      setIsLoading(false)
    }
  }
      

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-20 left-20 h-80 w-80 rounded-full bg-primary/30 blur-[120px]" />
        <div className="absolute right-0 bottom-10 h-96 w-96 rounded-full bg-primary/30 blur-[140px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl border border-white/50 bg-white/30 p-6 shadow-2xl shadow-black/5 backdrop-blur-2xl sm:p-9 dark:border-white/10 dark:bg-white/5">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight">
              Verify your email
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Confirm your email address to activate your account.
            </p>
            
          </div>

          {status === "verifying" ? (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <Spinner className="mx-auto mb-3 h-8 w-8 text-primary" />
              <p className="font-semibold">Verifying your email...</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Please wait a moment.
              </p>
            </div>
          ) : status === "success" ? (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <MailCheck className="mx-auto mb-3 h-8 w-8 text-primary" />
              <p className="font-semibold">Email verified</p>
              <p className="mt-1 text-sm text-muted-foreground">{message}</p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/70"
              >
                Go to sign in
              </Link>
            </div>
          ) : status === "error" ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-center">
              <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-destructive" />
              <p className="font-semibold">Verification failed</p>
              <p className="mt-1 text-sm text-muted-foreground">{message}</p>
              {token ? (
                <Button
                  type="button"
                  onClick={() => void runVerification(token)}
                  className="mt-4 h-11 w-full rounded-xl"
                >
                  Try again
                </Button>
              ) : (
                <Link
                  to="/login"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/70"
                >
                  Back to sign in
                </Link>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <Mail className="mx-auto mb-3 h-8 w-8 text-primary" />
              <p className="font-semibold">Check your email</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {email
                  ? `We sent a verification link to ${email}. Click it to activate your account.`
                  : "We sent you a verification link. Click it to activate your account."}
              </p>
            </div>
          )}
          {(status === "idle" || status === "error") && (
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <FieldGroup>
              
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium">
                      Email{" "}
                    </FieldLabel>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        type="email"
                        placeholder="Enter your email address"
                        className={`${fieldState.invalid ? "border-red-500" : ""} h-12 rounded-xl bg-white/30 pl-10 backdrop-blur-xl focus-visible:border-primary focus-visible:ring-primary/50`}
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
             
             
             
            </FieldGroup>

            <motion.div whileTap={{ scale: 0.98 }}>
              <Button
                type="submit"
                className="mt-3 h-12 w-full rounded-xl text-base shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
                disabled={isLoading || resendCooldown > 0}
              >
                {isLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                {isLoading
                  ? "Sending..."
                  : resendCooldown > 0
                    ? `Resend again in ${resendCooldown}s`
                    : "Resend Again"}
              </Button>
            </motion.div>
          </form>
          )}
          <div className="mt-7 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/70"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}