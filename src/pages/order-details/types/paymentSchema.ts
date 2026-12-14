import * as z from "zod"

export const paymentSchema = z.object({
  providerCode: z.enum(["KBZ_PAY", "WAVE_MONEY"]),
  transactionReference: z
    .string()
    .trim()
    .min(1, "Enter the transaction reference.")
    .max(255, "Transaction reference must be 255 characters or fewer."),
  image: z.custom<File | null>().superRefine((image, context) => {
    if (typeof File === "undefined" || !(image instanceof File)) {
      context.addIssue({
        code: "custom",
        message: "Upload your payment screenshot.",
      })
      return
    }

    if (image.size === 0) {
      context.addIssue({
        code: "custom",
        message: "The selected screenshot is empty.",
      })
    } else if (image.size > 5 * 1024 * 1024) {
      context.addIssue({
        code: "custom",
        message: "Screenshot must be 5 MB or smaller.",
      })
    }

    if (!image.type.startsWith("image/")) {
      context.addIssue({
        code: "custom",
        message: "Upload an image file.",
      })
    }
  }),
})
