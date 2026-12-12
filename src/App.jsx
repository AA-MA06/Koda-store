
import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/MainLayout";
import GuestRoute from "./routes/GuestRoute";
import UserRoute from "./routes/UserRoute";
import PagePlaceholder from "./pages/PagePlaceholder";
import OrderSuccess from "./pages/OrderSuccess";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

import Wishlist from "./pages/Wishlist";
import MyOrders from "./pages/Orders/UserOrders";
import OrderDetails from "./pages/Orders/OrderDetails";
import Profile from "./pages/Profile";

const P = (title) => <PagePlaceholder title={title} />;

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
      
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        <Route element={<GuestRoute />}>
          <Route path="/register" element={P("Register")} />
          <Route path="/verify-otp" element={P("Verify OTP")} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={P("Forgot Password")} />
        </Route>

        <Route element={<UserRoute />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/payment" element={P("Payment")} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/orders" element={<MyOrders />} />
          <Route path="/profile/orders/:id" element={<OrderDetails />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

