import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./views/pages/HomePage";
import ItemDetailsPage from "./views/pages/ItemDetailsPage";
import AboutUsPage from "./views/pages/AboutUsPage";
import ContactUsPage from "./views/pages/ContactUsPage";
import ListPage from "./views/pages/ListPage";
import CheckoutPage from "./views/pages/CheckoutPage";
import PaymentPage from "./views/pages/PaymentPage";
import LoginPage from "./views/pages/LoginPage";
import RegisterPage from "./views/pages/RegisterPage";
import OrdersPage from "./views/pages/OrdersPage";
import AdminDashboard from "./views/pages/AdminDashboard";
import { CartProvider } from "./views/components/Context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import InstallPrompt from "./views/components/GlobalComponent/InstallPrompt";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <WishlistProvider>
            <CartProvider>
              <BrowserRouter>
                <InstallPrompt />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/item/:id" element={<ItemDetailsPage />} />
                  <Route path="/about" element={<AboutUsPage />} />
                  <Route path="/about-us" element={<AboutUsPage />} />
                  <Route path="/contact-us" element={<ContactUsPage />} />
                  <Route path="/list" element={<ListPage />} />
                  <Route path="/view-list" element={<ListPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/payment" element={<PaymentPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </BrowserRouter>
            </CartProvider>
          </WishlistProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
