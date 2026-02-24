import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPasswordEntry from "./pages/ResetPasswordEntry";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Favorites from "./pages/Favorites";
import Reviews from "./pages/Reviews";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import ArtisanProducts from "./pages/ArtisanProducts";
import Artisans from "./pages/Artisans";
import ArtisanProfile from "./pages/ArtisanProfile";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import HomeFooterSection from "./features/home/components/HomeFooterSection";
import { Toaster } from "./components/ui/sonner";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { useGetCurrentUser } from "./features/accounts/api/use-get-current-user";

function App() {
  const { i18n } = useTranslation();
  const { data: currentUserResponse } = useGetCurrentUser();
  const userLanguage = currentUserResponse?.data?.user?.language;
  const hasSyncedInitialLanguage = useRef(false);

  useEffect(() => {
    const lang = i18n.resolvedLanguage || i18n.language || "en";
    const isRtl = lang === "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [i18n.language, i18n.resolvedLanguage]);

  useEffect(() => {
    if (hasSyncedInitialLanguage.current) return;

    const supported = new Set(["en", "fr", "ar"]);
    const storedLanguage = localStorage.getItem("app.language");
    const hasToken = Boolean(localStorage.getItem("token"));

    if (hasToken && userLanguage === undefined) return;

    const preferredLanguage =
      storedLanguage && supported.has(storedLanguage)
        ? storedLanguage
        : userLanguage && supported.has(userLanguage)
          ? userLanguage
          : "en";

    const current = i18n.resolvedLanguage || i18n.language || "en";
    if (current !== preferredLanguage) {
      void i18n.changeLanguage(preferredLanguage);
    }
    localStorage.setItem("app.language", preferredLanguage);
    hasSyncedInitialLanguage.current = true;
  }, [i18n, userLanguage]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/artisans" element={<Artisans />} />
            <Route path="/artisans/profile/:artisanId" element={<ArtisanProfile />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/artisans/:artisanId" element={<ArtisanProducts />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/reset-password/:token" element={<ResetPasswordEntry />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/accounts" element={<Account />} />
              <Route path="/account" element={<Account />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/success" element={<CheckoutSuccess />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderDetails />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
        <div className="mx-auto mt-12 w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-10">
          <HomeFooterSection />
        </div>
      </div>
      <Toaster />
    </BrowserRouter>
  );
}

export default App;
