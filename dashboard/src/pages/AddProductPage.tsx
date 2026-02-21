import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { AddProductForm } from "@/features/products/components/AddProductForm";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

function AddProductPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  const currentUserQuery = useQuery({
    queryKey: ["auth", "current-user", token],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const effectiveUser = currentUserQuery.data?.data.user ?? user;
  const role: OverviewRole = effectiveUser?.role === "admin" ? "admin" : "artisan";
  const fullName =
    `${effectiveUser?.firstName ?? ""} ${effectiveUser?.lastName ?? ""}`.trim() ||
    "Marketplace User";
  const fetchedUser = currentUserQuery.data?.data.user;

  useEffect(() => {
    if (!fetchedUser) return;
    const currentUserId = user?.id ?? user?._id;
    const fetchedUserId = fetchedUser.id ?? fetchedUser._id;
    const hasUserChanged =
      currentUserId !== fetchedUserId ||
      user?.firstName !== fetchedUser.firstName ||
      user?.lastName !== fetchedUser.lastName ||
      user?.email !== fetchedUser.email ||
      user?.role !== fetchedUser.role;
    if (hasUserChanged) {
      setAuth({ user: fetchedUser });
    }
  }, [fetchedUser, setAuth, user]);

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Add product"
      subtitle="Create a new product listing for your artisan catalog."
    >
      <AddProductForm
        onSuccess={() => navigate("/dashboard/products", { replace: true })}
        onCancel={() => navigate("/dashboard/products", { replace: true })}
        showCancel={true}
      />
    </DashboardShell>
  );
}

export default AddProductPage;
