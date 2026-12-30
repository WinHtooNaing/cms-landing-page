import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa"
import { FaXTwitter } from "react-icons/fa6"
import {
  ArrowRight,
  BadgeCheck,
  CpuAi,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react"

import logo from "@/assets/logo.png"
import { getFooterSection, type FooterItem } from "@/api/cms.footer"
import { getLogoSection } from "@/api/cms.logo"
import {
  CMS_DOCUMENT_KEYS,
  FOOTER_SECTION_KEYS,
  SITE_SETTING_SECTION_KEYS,
} from "@/lib/cms-key"
import { getContactSection } from "@/pages/contact/api/contact"
import { useUiStore } from "@/store/ui-store"

const socialIcons: Record<string, React.ElementType> = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  github: FaGithub,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  linkedin: FaLinkedin,
  x: FaXTwitter,
}

const contactIcons: Record<"email" | "phone" | "address", LucideIcon> = {
  email: Mail,
  phone: Phone,
  address: MapPin,
}

const shopLinks = [
  { name: "Home", path: "/" },
  { name: "All products", path: "/products" },
  { name: "On sale", path: "/products?hasDiscount=true" },
  { name: "About us", path: "/about" },
  { name: "Contact us", path: "/contact" },
]

const footerLinkClass =
  "inline-flex items-center text-sm text-white/60 transition-colors hover:text-white"

const SupportLink = ({ item }: { item: FooterItem }) => {
  const { name, url, pageKey, destinationType } = item.content

  if (destinationType === "internal" && pageKey) {
    const path = pageKey === "home" ? "/" : `/${pageKey}`
    return (
      <Link to={path} className={footerLinkClass}>
        {name}
      </Link>
    )
  }

  if (destinationType === "external" && url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={footerLinkClass}
      >
        {name}
      </a>
    )
  }

  return null
}

const Footer = () => {
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen)

  const { data: siteSettings, isPending: isLogoPending } = useQuery({
    queryKey: [CMS_DOCUMENT_KEYS.SITE_SETTINGS],
    queryFn: getLogoSection,
    staleTime: 5 * 60 * 1000,
  })

  const headerSection = siteSettings?.data.sections.find(
    (section) => section.key === SITE_SETTING_SECTION_KEYS.HEADER
  )
  const logoUrl = headerSection?.imageUrl || logo

  const { data: footer } = useQuery({
    queryKey: ["footer"],
    queryFn: getFooterSection,
  })

  const { data: contactInfo } = useQuery({
    queryKey: ["contact-us"],
    queryFn: async () => {
      const response = await getContactSection()
      return response.data.sections[0]?.content
    },
  })

  const sections = footer?.sections ?? []
  const description = sections.find(
    (section) => section.key === FOOTER_SECTION_KEYS.DESCRIPTION
  )
  const supportLinks = sections.find(
    (section) => section.key === FOOTER_SECTION_KEYS.SUPPORT_LINKS
  )
  const socialMedia = sections.find(
    (section) => section.key === FOOTER_SECTION_KEYS.SOCIAL_MEDIA
  )

  const contactDetails = [
    {
      key: "email" as const,
      value: contactInfo?.email,
      href: contactInfo?.email ? `mailto:${contactInfo.email}` : undefined,
    },
    {
      key: "phone" as const,
      value: contactInfo?.phone,
      href: contactInfo?.phone
        ? `tel:${contactInfo.phone.replace(/\s+/g, "")}`
        : undefined,
    },
    {
      key: "address" as const,
      value: contactInfo?.address,
    },
  ].filter((contact) => Boolean(contact.value))

  const sortedSupportLinks = [...(supportLinks?.items ?? [])].sort(
    (a, b) => a.position - b.position
  )
  const socialItems = [...(socialMedia?.items ?? [])]
    .sort((a, b) => a.position - b.position)
    .flatMap((item) => {
      const platform = item.content.platform?.toLowerCase()
      const Icon = platform ? socialIcons[platform] : undefined
      return Icon && item.content.url
        ? [
            {
              Icon,
              url: item.content.url,
              platform: platform ?? "social",
              position: item.position,
            },
          ]
        : []
    })

  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-24 bg-ink text-white/70">
      <div className="wrap grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.9fr_1.25fr] lg:gap-12 lg:py-16">
        {/* Brand */}
        <div>
          <Link
            to="/"
            aria-label="Tech Haven home"
            className="inline-flex rounded-xl bg-white px-3 py-2 shadow-sm"
          >
            {isLogoPending ? (
              <span
                aria-hidden="true"
                className="block h-8 w-[140px] animate-pulse rounded-md bg-muted"
              />
            ) : (
              <img
                src={logoUrl}
                alt="Tech Haven"
                width={140}
                className="h-8 w-auto object-contain"
              />
            )}
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
            {description?.content.description ||
              "We brings you carefully selected products, helpful customer support, and a convenient online shopping experience."}
          </p>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/70">
            <BadgeCheck className="size-3.5 text-gold" aria-hidden="true" />
            Curated tech, fashion, beauty &amp; home
          </p>
        </div>

        {/* Shop */}
        <nav aria-label="Shop">
          <h2 className="text-[11px] font-semibold tracking-[0.18em] text-white/40 uppercase">
            Shop
          </h2>
          <ul className="mt-5 space-y-3">
            {shopLinks.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className={footerLinkClass}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Support */}
        <nav aria-label="Support">
          <h2 className="text-[11px] font-semibold tracking-[0.18em] text-white/40 uppercase">
            Support
          </h2>
          {sortedSupportLinks.length > 0 && (
            <ul className="mt-5 space-y-3">
              {sortedSupportLinks.map((item) => (
                <li key={`${item.position}-${item.content.name}`}>
                  <SupportLink item={item} />
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/10"
          >
            <CpuAi className="size-3.5 text-gold" aria-hidden="true" />
            Ask the AI assistant
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </nav>

        {/* Contact + payments */}
        <div>
          <h2 className="text-[11px] font-semibold tracking-[0.18em] text-white/40 uppercase">
            Get in touch
          </h2>

          <ul className="mt-5 space-y-4">
            {contactDetails.map((contact) => {
              const Icon = contactIcons[contact.key]
              return (
                <li key={contact.key} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {contact.href ? (
                    <a
                      href={contact.href}
                      className="text-sm leading-8 break-all text-white/70 transition-colors hover:text-white"
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <p className="text-sm leading-8 text-white/70">
                      {contact.value}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>

          {socialItems.length > 0 && (
            <div className="mt-6 flex items-center gap-2">
              {socialItems.map(({ Icon, url, platform, position }) => (
                <a
                  key={`${platform}-${position}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={platform}
                  className="flex size-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:border-white hover:bg-white hover:text-ink"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}

          <div className="mt-7">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-white/40 uppercase">
              We accept
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex h-10 items-center gap-2 rounded-lg bg-white px-3">
                <img
                  src="/payments/kpay.png"
                  alt="KBZPay"
                  className="h-6 w-auto object-contain"
                />
              </span>
              <span className="flex h-10 items-center gap-2 rounded-lg bg-white px-3">
                <img
                  src="/payments/WavePay.png"
                  alt="WavePay"
                  className="h-6 w-auto object-contain"
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-col items-center justify-between gap-4 py-6 text-center text-xs text-white/45 md:flex-row md:text-left">
          <p>© {currentYear} Intership Project. All rights reserved.</p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/contact" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/contact" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Secure checkout
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
