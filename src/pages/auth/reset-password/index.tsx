import { resetPassword } from "@/api/auth"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { resetPasswordSchema } from "../types/authSchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import * as z from "zod"

export default function ResetPassword() {
 
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      newPassword: "",
      confirmPassword: "",
    },
  })

  const onSubmit = async (
    data: z.infer<typeof resetPasswordSchema>
  ) => {
    try {
      setIsLoading(true)
      const response = await resetPassword(data)

      if (response.success) {
        setSubmitted(true)
        toast.success("Your password has been reset.")
       
      } else {
        throw new Error(response.message || "Unable to reset your password")
      }
    } catch (error) {
      toast.error(
        (error as Error).message || "An error occurred while resetting your password"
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
              Reset your password
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose a new password for your account.
            </p>
          </div>

          {!token ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-center text-sm">
              This password reset link is missing its token. Request a new
              reset link to continue.
              <Link
                to="/forgot-password"
                className="mt-3 block font-semibold text-primary hover:text-primary/70"
              >
                Request a new reset link
              </Link>
            </div>
          ) : submitted ? (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <p className="font-semibold">Password updated</p>
              <p className="mt-1 text-sm text-muted-foreground">
                You can now sign in with your new password.
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/70"
              >
                Go to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FieldGroup>
                {(["newPassword", "confirmPassword"] as const).map((name) => (
                  <Controller
                    key={name}
                    name={name}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel className="text-sm font-medium">
                          {name === "newPassword"
                            ? "New password"
                            : "Confirm new password"}
                        </FieldLabel>
                        <div className="relative">
                          <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            {...field}
                            type={showPasswords ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder={
                              name === "newPassword"
                                ? "Enter a new password"
                                : "Re-enter your new password"
                            }
                            className={`${fieldState.invalid ? "border-red-500" : ""} h-12 rounded-xl bg-white/30 px-10 pr-12 backdrop-blur-xl focus-visible:border-primary focus-visible:ring-primary/50`}
                          />
                          {name === "confirmPassword" && (
                            <button
                              type="button"
                              onClick={() =>
                                setShowPasswords((previous) => !previous)
                              }
                              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
                              aria-label={
                                showPasswords ? "Hide passwords" : "Show passwords"
                              }
                            >
                              {showPasswords ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          )}
                        </div>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                ))}

                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    className="h-12 w-full rounded-xl text-base shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
                    disabled={isLoading}
                  >
                    {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                    Reset password
                  </Button>
                </motion.div>
              </FieldGroup>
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
