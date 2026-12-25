import { Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { getContactSection } from "./api/contact"
import { Skeleton } from "@/components/ui/skeleton"

const Contactpage = () => {
  const { data, isPending } = useQuery({
    queryKey: ["contact-us"],
    queryFn: async () => {
      const response = await getContactSection()
      return response.data.sections[0].content
    },
  })

  if (isPending) {
    return (
      <main className="min-h-[60vh] px-4 pt-10 sm:px-6 sm:pt-12 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <section className="mb-12 flex flex-col items-center gap-4">
            <Skeleton className="h-10 w-56 rounded-full" />
            <Skeleton className="h-12 w-72 max-w-full" />
            <Skeleton className="h-5 w-full max-w-2xl" />
            <Skeleton className="h-5 w-3/4 max-w-xl" />
          </section>
          <div className="grid gap-8 lg:grid-cols-5">
            <Skeleton className="h-[34rem] rounded-2xl lg:col-span-2" />
            <Skeleton className="h-[34rem] rounded-2xl lg:col-span-3" />
          </div>
        </div>
      </main>
    )
  }
  const contactDetails = [
    {
      icon: Mail,
      title: data?.emailTitle,
      description: data?.emailDescription,
      value: data?.email,
    },
    {
      icon: Phone,
      title: data?.phoneTitle,
      description: data?.phoneDescription,
      value: data?.phone,
    },
    {
      icon: MapPin,
      title: data?.addressTitle,
      description: data?.addressDescription,
      value: data?.address,
    },
    {
      icon: Clock,
      title: data?.businessHoursTitle,
      description: data?.businessHoursDescription,

      value: `${data?.workingDays.at(0)} - ${data?.workingDays.at(-1)} , ${data?.openingTime} AM - ${data?.closingTime} PM`,
    },
  ]

  return (
    <main className="min-h-[70vh] bg-background px-4 pt-10 text-foreground sm:px-6 sm:pt-12 lg:px-10">
      <div className="pointer-events-none absolute top-20 left-20 z-0 h-80 w-80 rounded-full bg-primary/30 blur-[120px] sm:top-50 sm:left-100 sm:h-100 sm:w-150" />

      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          viewport={{ once: true, amount: 0.2 }}

          className="mb-12 text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
            <MessageCircle className="h-4 w-4" />
            We'd Love to Hear From You
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Contact <span className="text-primary">Us</span>
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Have a question about our products or need help with an order? Our
            team at Tech Haven is here to help you find the right technology for
            your needs.
          </p>
        </motion.div>

        {/* Contact Information and Form */}
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Contact Information */}
          <section className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
              viewport={{ once: true, amount: 0.2 }}
              className="h-full rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8"
            >
              <h2 className="mb-3 text-2xl font-bold">Get in Touch</h2>

              <p className="mb-8 leading-7 text-muted-foreground">
                Whether you have questions, feedback, or need assistance, we're
                always happy to hear from you.
              </p>

              <div className="space-y-7">
                {contactDetails.map((item) => {
                  const Icon = item.icon

                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground transition-colors hover:bg-accent">
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="mb-1 font-semibold">{item.title}</h3>

                        <p className="mb-1 text-sm text-muted-foreground">
                          {item.description}
                        </p>

                        <p className="text-sm font-medium wrap-break-word">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-10 border-t border-border pt-6">
                <p className="text-sm leading-6 text-muted-foreground">
                  Your satisfaction matters to us. Let us know how we can make
                  your Tech Haven experience better.
                </p>
              </div>
            </motion.div>
          </section>

          {/* Contact Form */}
          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-3"
          >
            <Card className="h-full rounded-2xl border-border bg-card shadow-sm">
              <CardHeader className="p-6 sm:p-8">
                <CardTitle className="text-2xl">Send Us a Message</CardTitle>

                <CardDescription className="text-base">
                  Fill out the form below and tell us how we can help.
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 pb-8 sm:px-8">
                <form
                  className="space-y-5"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium">
                        Full Name
                      </label>

                      <Input
                        id="name"
                        name="name"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        Email Address
                      </label>

                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="subject" className="text-sm font-medium">
                      Subject
                    </label>

                    <Input
                      id="subject"
                      name="subject"
                      placeholder="What is your message about?"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">
                      Your Message
                    </label>

                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Write your message here..."
                      required
                      minLength={10}
                      rows={6}
                      className="resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 py-6 text-base sm:w-auto"
                  >
                    Send Message
                  </Button>

                  <p className="text-xs leading-5 text-muted-foreground">
                    We'll use your information to respond to your inquiry.
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.section>
        </div>

        {/* Additional Help */}
        <div className="mt-12 rounded-2xl border border-border bg-muted p-6 text-center sm:p-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            viewport={{ once: true, amount: 0.2 }}
            className="mb-2 text-xl font-bold text-foreground"
          >
            Still Have Questions?
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-muted-foreground"
          >
            We're happy to help you find the right products and solutions for
            your needs.
          </motion.p>
        </div>
      </div>
    </main>
  )
}

export default Contactpage
