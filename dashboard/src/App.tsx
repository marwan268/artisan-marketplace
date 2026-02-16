import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { ArtisanProvider } from "@/context/ArtisanContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Dashboard } from "@/pages/Dashboard";
import { Products } from "@/pages/Products";
import { ProductFormPage } from "@/pages/ProductFormPage";
import { Orders } from "@/pages/Orders";
import { OrderDetail } from "@/pages/OrderDetail";
import { Profile } from "@/pages/Profile";
import { Register } from "@/pages/Register";
import { Login } from "@/pages/Login";
import { ForgotPassword } from "@/pages/ForgotPassword";
import { ResetPassword } from "@/pages/ResetPassword";
import { VerifyEmail } from "@/pages/VerifyEmail";

function App() {
  return (
    <BrowserRouter>
        <AuthProvider>
          <ArtisanProvider>
            <ProductsProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/verify-email/:token" element={<VerifyEmail />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Dashboard />} />
                  <Route path="produits" element={<Products />} />
                  <Route path="produits/nouveau" element={<ProductFormPage />} />
                  <Route path="produits/:id/modifier" element={<ProductFormPage />} />
                  <Route path="commandes" element={<Orders />} />
                  <Route path="commandes/:id" element={<OrderDetail />} />
                  <Route path="profil" element={<Profile />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ProductsProvider>
          </ArtisanProvider>
        </AuthProvider>
      </BrowserRouter>
  );
}

export default App;