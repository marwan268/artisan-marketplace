import { Navigate } from "react-router-dom";

import AdminProductsPage from "@/pages/AdminProductsPage";
import ArtisanProductsPage from "@/pages/ArtisanProductsPage";
import { useAuthStore } from "@/stores/auth.store";

function ProductsPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (user.role === "admin") {
    return <AdminProductsPage />;
  }

  return <ArtisanProductsPage />;
}

export default ProductsPage;
