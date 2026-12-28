import { useEffect, useState, type FormEvent } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CpuAi,
  Heart,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Truck,
  User,
} from "lucide-react"
import { toast } from "sonner"

import logo from "@/assets/logo.png"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { getLogoSection } from "@/api/cms.logo"
import { CMS_DOCUMENT_KEYS, SITE_SETTING_SECTION_KEYS } from "@/lib/cms-key"
import { getAddToCartItems } from "@/pages/cart/api/addToCart"
import { getCategories } from "@/pages/products/api/categories"
import { useAuthStore } from "@/store/user-store"
import { useUiStore } from "@/store/ui-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { cn } from "@/lib/utils"

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/products" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
]

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
    isActive
      ? "bg-primary/10 font-semibold text-primary"
      : "text-foreground/70 hover:bg-muted hover:text-foreground"
  )

function AnnouncementBar() {
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen)

  return (
    <div className="bg-ink text-white">
      <div className="wrap flex h-9 items-center justify-between gap-3 text-xs">
        <p className="flex min-w-0 items-center gap-1.5 text-white/75">
          <Truck
            className="size-3.5 shrink-0 text-white/60"
            aria-hidden="true"
          />
          <span className="truncate">
            <span className="sm:hidden">Nationwide delivery</span>
            <span className="hidden sm:inline">
              Nationwide delivery across Myanmar
            </span>
          </span>
        </p>

        <p className="hidden items-center gap-1.5 text-white/75 md:flex">
          <ShieldCheck className="size-3.5 text-white/60" aria-hidden="true" />
          Secure payments with KBZPay &amp; WavePay
        </p>

        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          className="group inline-flex shrink-0 items-center gap-1.5 font-medium text-white transition-colors hover:text-white/80"
        >
          <CpuAi className="size-3.5 text-gold" aria-hidden="true" />
          <span className="hidden sm:inline">Need help choosing?</span>
          <span className="sm:hidden">Ask AI</span>
          <span className="hidden sm:inline">Ask our AI assistant</span>
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  )
}

function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await getCategories()).data,
    enabled: open,
  })

  const go = (path: string) => {
    onOpenChange(false)
    navigate(path)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = String(formData.get("q") ?? "").trim()
    go(query ? `/products?search=${encodeURIComponent(query)}` : "/products")
  }

  const quickLinks = [
    { label: "New arrivals", path: "/products", icon: CpuAi },
    { label: "On sale", path: "/products?hasDiscount=true", icon: Tag },
    ...categories.slice(0, 4).map((category) => ({
      label: category.name,
      path: `/products?categoryId=${category.id}`,
      icon: LayoutGrid,
    })),
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[10vh] max-h-[80dvh] w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden rounded-3xl bg-card p-0 shadow-2xl ring-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">
          Search by product name, brand or category.
        </DialogDescription>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-b border-border px-5 py-4"
        >
          <Search className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <input
            autoFocus
            name="q"
            type="search"
            placeholder="Search products, brands and categories…"
            aria-label="Search products"
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" className="h-11 shrink-0 px-5">
            Search
          </Button>
        </form>

        <div className="space-y-3 p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Popular right now
          </p>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map(({ label, path, icon: Icon }) => (
              <button
                key={path + label}
                type="button"
                onClick={() => go(path)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const Navbar = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8)
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setIsSearchOpen(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const user = useAuthStore((state) => state.user)
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen)
  const setWishlistOpen = useUiStore((state) => state.setWishlistOpen)
  const wishlistCount = useWishlistStore((state) => state.items.length)
  const isCustomer = user?.role === "CUSTOMER"

  const { data: siteSettings, isPending: isLogoPending } = useQuery({
    queryKey: [CMS_DOCUMENT_KEYS.SITE_SETTINGS],
    queryFn: getLogoSection,
    staleTime: 5 * 60 * 1000,
  })

  const headerSection = siteSettings?.data.sections.find(
    (section) => section.key === SITE_SETTING_SECTION_KEYS.HEADER
  )
  const logoUrl = headerSection?.imageUrl || logo
  const logoAlt = headerSection?.content.alt || "logo alt"

  const { data: cartItems } = useQuery({
    queryKey: ["addToCart"],
    queryFn: async () => (await getAddToCartItems()).data.items,
    enabled: isCustomer,
  })
  const cartCount = isCustomer ? (cartItems?.length ?? 0) : 0

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await getCategories()).data,
  })

  const handleLogout = () => {
    useAuthStore.getState().setUser(null)
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    queryClient.removeQueries({ queryKey: ["addToCart"] })
    toast.success("You have been signed out")
    navigate("/")
  }

  return (
    <>
      <AnnouncementBar />

      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-background/90 backdrop-blur-xl transition-shadow duration-300 supports-[backdrop-filter]:bg-background/80",
          isScrolled
            ? "border-border shadow-[0_12px_32px_-24px_rgba(52,36,24,0.45)]"
            : "border-transparent"
        )}
      >
        <div className="wrap flex h-16 items-center justify-between gap-3 lg:h-[72px]">
          {/* Left: mobile menu + logo */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open menu"
              className="-ml-1 inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>

            <Link to="/" className="shrink-0" aria-label={`${logoAlt} home`}>
              {isLogoPending ? (
                <span
                  aria-hidden="true"
                  className="block h-8 w-[132px] animate-pulse rounded-md bg-muted sm:h-9"
                />
              ) : (
                <img
                  src={logoUrl}
                  alt={logoAlt}
                  width={132}
                  className="h-8 w-auto object-contain sm:h-9"
                />
              )}
            </Link>
          </div>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={desktopLinkClass}
              >
                {link.name}
              </NavLink>
            ))}

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/70 transition-colors outline-none hover:bg-muted hover:text-foreground data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
                  >
                    Categories
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </button>
                }
              />
              <DropdownMenuContent
                align="start"
                sideOffset={10}
                className="w-64 rounded-2xl border border-border bg-card p-2 shadow-xl"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 pb-1 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Browse by category
                  </DropdownMenuLabel>
                  {categories.slice(0, 9).map((category) => (
                    <DropdownMenuItem
                      key={category.id}
                      onClick={() =>
                        navigate(`/products?categoryId=${category.id}`)
                      }
                      className="cursor-pointer rounded-lg px-2 py-2 text-sm text-foreground focus:bg-primary/5 focus:text-primary"
                    >
                      {category.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="my-1.5 bg-border" />
                <DropdownMenuItem
                  onClick={() => navigate("/products")}
                  className="cursor-pointer rounded-lg px-2 py-2 text-sm font-semibold text-primary focus:bg-primary/5"
                >
                  View all products
                  <ArrowRight className="ml-auto size-4" aria-hidden="true" />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search products"
              className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted xl:hidden"
            >
              <Search className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="mr-1 hidden h-10 w-56 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground xl:flex 2xl:w-64"
            >
              <Search className="size-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 text-left whitespace-nowrap">
                Search products
              </span>
              <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Saved items${wishlistCount ? `, ${wishlistCount} saved` : ""}`}
              className="relative inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
            >
              <Heart className="size-5" aria-hidden="true" />
              <AnimatePresence>
                {wishlistCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sale px-1 text-[10px] font-bold text-sale-foreground"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <Link
              to="/cart"
              aria-label={`Shopping cart${cartCount ? `, ${cartCount} items` : ""}`}
              className="relative inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                    className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Account menu"
                      className="ml-1 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                    >
                      <Avatar className="size-9 border border-border">
                        <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
                          {(user.name || "U").slice(0, 1).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="w-60 rounded-2xl border border-border bg-card p-2 shadow-xl"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-2 py-1.5">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="my-1 bg-border" />
                    <DropdownMenuItem
                      onClick={() => navigate("/profile")}
                      className="cursor-pointer rounded-lg px-2 py-2 text-sm focus:bg-primary/5"
                    >
                      <User className="size-4" aria-hidden="true" />
                      My profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/order")}
                      className="cursor-pointer rounded-lg px-2 py-2 text-sm focus:bg-primary/5"
                    >
                      <Package className="size-4" aria-hidden="true" />
                      My orders
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/cart")}
                      className="cursor-pointer rounded-lg px-2 py-2 text-sm focus:bg-primary/5"
                    >
                      <ShoppingCart className="size-4" aria-hidden="true" />
                      Shopping cart
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator className="my-1 bg-border" />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleLogout}
                    className="cursor-pointer rounded-lg px-2 py-2 text-sm"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                to="/login"
                className="ml-1 hidden h-10 items-center gap-2 rounded-full bg-primary pr-4 pl-4 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md sm:inline-flex"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <SearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />

      {/* Mobile navigation drawer */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent
          side="left"
          className="w-[min(88vw,360px)] max-w-none gap-0 border-r border-border bg-card p-0 sm:max-w-none"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Browse pages, categories and account options.
          </SheetDescription>

          <div className="border-b border-border px-5 py-5 pr-14">
            <Link
              to="/"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex"
            >
              {isLogoPending ? (
                <span
                  aria-hidden="true"
                  className="block h-9 w-[140px] animate-pulse rounded-md bg-muted"
                />
              ) : (
                <img
                  src={logoUrl}
                  alt={logoAlt}
                  width={140}
                  className="h-9 w-auto object-contain"
                />
              )}
            </Link>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                const query = String(
                  new FormData(event.currentTarget).get("q") ?? ""
                ).trim()
                setIsMobileOpen(false)
                navigate(
                  query
                    ? `/products?search=${encodeURIComponent(query)}`
                    : "/products"
                )
              }}
              className="flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-3"
            >
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                name="q"
                type="search"
                placeholder="Search products…"
                aria-label="Search products"
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </form>

            <nav aria-label="Mobile" className="flex flex-col">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold transition-colors",
                      isActive
                        ? "bg-primary/8 text-primary"
                        : "text-foreground hover:bg-muted"
                    )
                  }
                >
                  {link.name}
                  <ChevronRight
                    className="size-4 opacity-50"
                    aria-hidden="true"
                  />
                </NavLink>
              ))}
            </nav>

            {categories.length > 0 && (
              <div>
                <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Shop by category
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/products?categoryId=${category.id}`}
                      onClick={() => setIsMobileOpen(false)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-[13px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto space-y-3 border-t border-border p-5">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  <Avatar className="size-10 border border-border">
                    <AvatarFallback className="bg-primary/10 font-bold text-primary">
                      {(user.name || "U").slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsMobileOpen(false)
                      navigate("/profile")
                    }}
                  >
                    <User className="size-4" aria-hidden="true" />
                    Profile
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsMobileOpen(false)
                      navigate("/order")
                    }}
                  >
                    <Package className="size-4" aria-hidden="true" />
                    Orders
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsMobileOpen(false)
                    handleLogout()
                  }}
                  className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="h-11 w-full"
                  onClick={() => {
                    setIsMobileOpen(false)
                    navigate("/login")
                  }}
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  Sign in
                </Button>
                <Button
                  variant="outline"
                  className="h-11 w-full"
                  onClick={() => {
                    setIsMobileOpen(false)
                    navigate("/register")
                  }}
                >
                  Create an account
                </Button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setIsMobileOpen(false)
                setAssistantOpen(true)
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
            >
              <CpuAi className="size-4 text-gold" aria-hidden="true" />
              Ask the AI shopping assistant
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default Navbar
