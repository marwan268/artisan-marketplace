import { Navigate } from "react-router-dom";

import AdminOrdersPage from "@/pages/AdminOrdersPage";
import ArtisanOrdersPage from "@/pages/ArtisanOrdersPage";
import { useAuthStore } from "@/stores/auth.store";

function OrdersPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (user.role === "admin") {
    return <AdminOrdersPage />;
  }

  return <ArtisanOrdersPage />;
}

export default OrdersPage;
