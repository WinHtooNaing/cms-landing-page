import Main from "./layouts/Main"
import Aboutpage from "./pages/About"
import Homepage from "./pages/Home"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import Productspage from "./pages/Products"
import Contactpage from "./pages/Contact"
import ProductDetails from "./pages/ProductDetails"
import AddToCart from "./pages/AddToCart"
import Register from "./pages/auth/Register"
import Login from "./pages/auth/Login"
import AuthProvider from "./provider/AuthProvider"
import RouteProtect from "./components/auth/RouteProtect"
import OrderPage from "./pages/Order"
import OrderDetailsPage from "./pages/OrderDetails"
import Profile from "./pages/Profile"
import ForgotPassword from "./pages/auth/forgot-password"
import ResetPassword from "./pages/auth/reset-password"
import VerifyEmail from "./pages/auth/verify-email"

export function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <AuthProvider>
          <Main />
        </AuthProvider>
      ),
      children: [
        {
          index: true,
          element: <Homepage />,
        },
        {
          path: "/about",
          element: <Aboutpage />,
        },
        {
          path: "/products",
          element: <Productspage />,
        },
        {
          path: "/contact",
          element: <Contactpage />,
        },
        {
          path: "/products/:id",
          element: <ProductDetails />,
        },
        {
          element: <RouteProtect />,
          children: [
            {
              path: "cart",
              element: <AddToCart />,
            },
            {
              path: "order",
              element: <OrderPage />,
            },
            {
              path: "order/:id",
              element: <OrderDetailsPage />,
            },
            {
              path: "/profile",
              element: <Profile />,
            },
          ],
        },
        {
          path: "/register",
          element: <Register />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path: "/forgot-password",
          element: <ForgotPassword />,
        },
        {
          path: "/reset-password",
          element: <ResetPassword />,
        },
        {
          path: "/verify-email",
          element: <VerifyEmail />,
        },
      ],
    },
    {
      path: "/",
      element: <Main />,
    },
  ])
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
