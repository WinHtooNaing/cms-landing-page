import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { forgotPassword } from "@/api/auth"
import { forgotPasswordSchema } from "../types/authSchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Mail } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import * as z from "zod"    

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  })

  const onSubmit = async (
    data: z.infer<typeof forgotPasswordSchema>
  ) => {
    try {
      setIsLoading(true)
      const response = await forgotPassword(data.email)

      if (response.success) {
        setSubmitted(true)
        toast.success("Password reset email sent.")
      } else {
        throw new Error(
          response.message || "Unable to send reset instructions"
        )
      }
    } catch (error) {
      toast.error(
        (error as Error).message ||
          "An error occurred while sending reset instructions"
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
              Forgot password?
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
                             Enter your email address and we will send you a password reset link.

            </p>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <Mail className="mx-auto mb-3 h-8 w-8 text-primary" />
              <p className="font-semibold">Check your email</p>
              <p className="mt-1 text-sm text-muted-foreground">
                If an account exists for {form.getValues("email")}, reset
                email have been sent.

              </p>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FieldGroup>
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel className="text-sm font-medium">
                        Email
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

                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    className="h-12 w-full rounded-xl text-base shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
                    disabled={isLoading}
                  >
                    {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                    Send password reset email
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