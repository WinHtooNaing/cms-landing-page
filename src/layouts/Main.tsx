import Footer from "@/components/Footer"
import Navbar from "@/components/Nav"
import ScrollToTop from "@/components/ScrollToTop"
import WishlistDrawer from "@/components/WishlistDrawer"
import AIShoppingAssistantDrawer from "@/pages/products/components/AIShoppingAssistantDrawer"
import { Outlet } from "react-router-dom"

const Main = () => {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WishlistDrawer />
      <AIShoppingAssistantDrawer />
    </div>
  )
}

export default Main
