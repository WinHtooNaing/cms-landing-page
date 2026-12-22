import { AnimatePresence, motion } from "motion/react"
import { LogIn, Menu, ShoppingCartPlus, X } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import logo from "@/assets/logo.png"

import { useAuthStore } from "@/store/user-store"
import { getAddToCartItems } from "@/pages/cart/api/addToCart"
import { getLogoSection } from "@/api/cms.logo"

import { Avatar, AvatarFallback } from "./ui/avatar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CMS_DOCUMENT_KEYS, SITE_SETTING_SECTION_KEYS } from "@/lib/cms-key"

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const user = useAuthStore((state) => state.user)

  const { data: siteSettings } = useQuery({
    queryKey: [CMS_DOCUMENT_KEYS.SITE_SETTINGS],
    queryFn: getLogoSection,
    staleTime: 0,
    refetchInterval: 30 * 1000,
  })

  const headerSection = siteSettings?.data.sections.find(
    (section) => section.key === SITE_SETTING_SECTION_KEYS.HEADER
  )

  const logoUrl = headerSection?.imageUrl || logo
  const logoAlt = headerSection?.content.alt || "Tech Haven"

  const { data: cartItems } = useQuery({
    queryKey: ["addToCart"],
    queryFn: async () => {
      const response = await getAddToCartItems()
      return response.data.items
    },
    enabled: user?.role === "CUSTOMER",
  })
  

  // Navigation Links
  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ]

  // Close Mobile Sidebar
  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  // Navigation Link Styles
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-5 py-2.5 text-sm transition-all duration-300 ${
      isActive
        ? "bg-white/20 text-primary font-semibold shadow-sm"
        : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
    }`

  // Logout
  const handleLogout = () => {
    useAuthStore.getState().setUser(null)
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
  }

  return (
    <>
      {/* Navbar background glow */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          top: isScrolled ? 0 : 20,
          width: isScrolled ? "100%" : "80%",
          borderRadius: isScrolled ? 0 : 24,
          opacity: isScrolled ? 0.5 : 0.8,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed left-1/2 z-40 h-24 -translate-x-1/2 bg-gradient-to-r from-primary/40 via-fuchsia-400/30 to-primary/40 blur-3xl"
      />

      {/* Navbar */}
      <motion.nav
        initial={false}
        animate={{
          top: isScrolled ? 0 : 20,
          width: isScrolled ? "100%" : "80%",
          borderRadius: isScrolled ? 0 : 24,
          paddingTop: isScrolled ? 12 : 14,
          paddingBottom: isScrolled ? 12 : 14,
          backgroundColor: isScrolled
            ? "rgba(255,255,255,0.85)"
            : "rgba(255,255,255,0.35)",
          boxShadow: isScrolled
            ? "0 10px 30px -10px rgba(0,0,0,0.15)"
            : "0 20px 60px -20px rgba(0,0,0,0.25)",
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed left-1/2 z-50 flex -translate-x-1/2 items-center justify-between border border-white/40 px-4 text-foreground backdrop-blur-2xl md:px-8 dark:border-white/10"
      >
        {/* Desktop Logo */}
        <NavLink to="/" className="shrink-0">
          <img
            src={logoUrl}
            alt={logoAlt}
            width={130}
            className="object-contain"
          />
        </NavLink>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={navLinkClass}>
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Cart + User + Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* Shopping Cart */}
          {user?.role === "CUSTOMER" && (
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative rounded-full border border-white/20 bg-white/10 p-3 transition-all hover:bg-white/20"
            >
              <ShoppingCartPlus className="h-5 w-5" />

              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartItems?.length || 0}
                  initial={{ scale: 0, opacity: 0, y: -8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0, y: 8 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 20,
                  }}
                  className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground"
                >
                  {cartItems?.length || 0}
                </motion.span>
              </AnimatePresence>
            </Link>
          )}
          <div className="">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
      type="button"
      className="rounded-full outline-none"
    >
                    <Avatar>
                      <AvatarFallback>
                        {user.name.slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    </button>
                  }
                >
                  Open
                </DropdownMenuTrigger>

                <DropdownMenuContent>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>

                    <DropdownMenuItem>
                      <Link to="/profile">Profile</Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem>
                      <Link to="/order">Order</Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="text-red-500 hover:bg-red-500"
                      onClick={handleLogout}
                    >
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              
<Link
  to="/login"
  className="group relative hidden items-center gap-2 overflow-hidden rounded-full border border-primary/20 bg-gradient-to-r from-primary to-primary/50 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 active:scale-95 md:inline-flex"
>
  {/* Hover shine effect */}
  <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />

  <LogIn
    size={18}
    className="relative transition-transform duration-300 group-hover:translate-x-1"
  />

  <span className="relative">Login</span>
</Link>

            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className="rounded-full border border-white/20 bg-white/10 p-3 transition-all hover:bg-white/20 md:hidden"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={isSidebarOpen}
            aria-controls="mobile-sidebar"
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Overlay */}
      <div
        onClick={closeSidebar}
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-all duration-300 md:hidden ${
          isSidebarOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Mobile Sidebar */}
      <aside
        id="mobile-sidebar"
        aria-label="Mobile navigation"
        aria-hidden={!isSidebarOpen}
        className={`fixed top-0 right-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col border-l border-white/20 bg-white/10 p-6 text-foreground shadow-2xl backdrop-blur-2xl transition-transform duration-300 ease-in-out md:hidden ${
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="mb-10 flex items-center justify-between">
          <NavLink to="/" onClick={closeSidebar}>
            <img
              src={logoUrl}
              alt={logoAlt}
              width={120}
              className="object-contain"
            />
          </NavLink>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-full border border-white/20 bg-white/10 p-2 hover:bg-white/20"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Sidebar Links */}
        <div className="flex flex-col gap-3">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={closeSidebar}
              className={navLinkClass}
            >
              {link.name}
            </NavLink>
          ))}
          {!user && (
            <Link
              to="/login"
              onClick={closeSidebar}
              className="group relative mt-3 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-primary/20 bg-gradient-to-r from-primary to-primary/50 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 active:scale-95"
            >
              <LogIn
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
              Login
            </Link>
          )}
        </div>
      </aside>
    </>
  )
}

export default Navbar
