import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { EditProductForm } from "@/features/products/components/EditProductForm";
import { useGetProduct } from "@/features/products/api/use-get-product";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

function EditProductPage() {
  const { id } = useParams<{ id: string }>();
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

  const { data: productData, isLoading, isError, error } = useGetProduct(id ?? "");

  const product = productData?.data?.product;

  if (!id) {
    return (
      <DashboardShell
        role={role}
        userName={fullName}
        onLogout={logout}
        title="Edit product"
        subtitle="Invalid product."
      >
        <Button variant="outline" asChild>
          <Link to="/dashboard/products">Back to products</Link>
        </Button>
      </DashboardShell>
    );
  }

  if (isLoading) {
    return (
      <DashboardShell
        role={role}
        userName={fullName}
        onLogout={logout}
        title="Edit product"
        subtitle="Loading…"
      >
        <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          <span>Loading product…</span>
        </div>
      </DashboardShell>
    );
  }

  if (isError || !product) {
    return (
      <DashboardShell
        role={role}
        userName={fullName}
        onLogout={logout}
        title="Edit product"
        subtitle="We couldn’t load this product."
      >
        <p className="text-sm text-destructive">
          {error && typeof error === "object" && "message" in error
            ? String((error as { message: string }).message)
            : "Product not found or you don’t have permission to edit it."}
        </p>
        <Button variant="outline" asChild className="mt-4">
          <Link to="/dashboard/products">Back to products</Link>
        </Button>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Edit product"
      subtitle={`Editing "${product.name}".`}
    >
      <EditProductForm
        product={product}
        onSuccess={() => navigate("/dashboard/products", { replace: true })}
        onCancel={() => navigate("/dashboard/products", { replace: true })}
        showCancel={true}
      />
    </DashboardShell>
  );
}

export default EditProductPage;
