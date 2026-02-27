import { Navigate, Route, Routes } from "react-router-dom";

import RequireAdminRoute from "@/components/auth/RequireAdminRoute";
import RequireArtisanRoute from "@/components/auth/RequireArtisanRoute";
import AdminArtisansPage from "@/pages/AdminArtisansPage";
import AdminCategoriesPage from "@/pages/AdminCategoriesPage";
import AdminProfilePage from "@/pages/AdminProfilePage";
import AdminReviewsPage from "@/pages/AdminReviewsPage";
import AdminUsersPage from "@/pages/AdminUsersPage";
import AuthPage from "@/pages/AuthPage";
import DashboardPage from "@/pages/DashboardPage";
import ArtisanReviewsPage from "@/pages/ArtisanReviewsPage";
import OrdersPage from "@/pages/ArtisanOrdersPage";
import OrderDetailPage from "@/pages/OrderDetailPage";
import ProductsPage from "@/pages/ProductsPage";
import AddProductPage from "@/pages/AddProductPage";
import EditProductPage from "@/pages/EditProductPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import SettingsPage from "@/pages/SettingsPage";
import VerifyEmailPage from "@/pages/VerifyEmailPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route element={<RequireArtisanRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dashboard/products" element={<ProductsPage />} />
        <Route path="/dashboard/products/new" element={<AddProductPage />} />
        <Route
          path="/dashboard/products/:id/edit"
          element={<EditProductPage />}
        />
        <Route path="/dashboard/orders" element={<OrdersPage />} />
        <Route path="/dashboard/orders/:id" element={<OrderDetailPage />} />
        <Route path="/dashboard/settings" element={<SettingsPage />} />
        <Route path="/dashboard/my-reviews" element={<ArtisanReviewsPage />} />
      </Route>
      <Route element={<RequireAdminRoute />}>
        <Route path="/dashboard/artisans" element={<AdminArtisansPage />} />
        <Route path="/dashboard/categories" element={<AdminCategoriesPage />} />
        <Route path="/dashboard/orders" element={<AdminOrdersPage />} />
        <Route path="/dashboard/reviews" element={<AdminReviewsPage />} />
        <Route path="/dashboard/users" element={<AdminUsersPage />} />
        <Route path="/dashboard/profile" element={<AdminProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
