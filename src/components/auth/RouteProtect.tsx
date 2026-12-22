import { useAuthStore } from "@/store/user-store"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"

const RouteProtect = () => {
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)
  const location = useLocation()

  if (isLoading) {
    return (
      <main
        className="mx-auto flex min-h-screen w-[90%] max-w-7xl flex-col gap-6 pt-32"
        role="status"
        aria-label="Checking your session"
        aria-busy="true"
      >
        <Skeleton className="h-10 w-48" aria-hidden="true" />
        <Skeleton className="h-5 w-72 max-w-full" aria-hidden="true" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" aria-hidden="true" />
          <Skeleton className="h-72 rounded-xl" aria-hidden="true" />
        </div>
      </main>
    )
  }

  if (user?.role !== "CUSTOMER") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}${location.hash}`,
        }}
      />
    )
  }

  return <Outlet />
}

export default RouteProtect
