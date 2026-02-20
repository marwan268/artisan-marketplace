import { Navigate, Outlet } from "react-router-dom";

import { useAuthStore } from "@/stores/auth.store";

function RequireArtisanRoute() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const isAllowedRole = user?.role === "artisan" || user?.role === "admin";

  if (!token || !user || !isAllowedRole) {
    return <Navigate to="/?auth=login" replace />;
  }

  return <Outlet />;
}

export default RequireArtisanRoute;
