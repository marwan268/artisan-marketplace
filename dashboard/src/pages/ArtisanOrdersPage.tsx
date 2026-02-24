import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle, ShoppingCart } from "lucide-react";

import DashboardShell from "@/components/layout/DashboardShell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGetSellerOrders } from "@/features/orders/api/use-get-seller-orders";
import { OrdersFilters } from "@/features/orders/components/OrdersFilters";
import { OrdersPagination } from "@/features/orders/components/OrdersPagination";
import { OrdersTable } from "@/features/orders/components/OrdersTable";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";

const ITEMS_PER_PAGE = 20;

function ArtisanOrdersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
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

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const statusFilter = searchParams.get("status") ?? "";
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error } = useGetSellerOrders({
    page,
    limit: ITEMS_PER_PAGE,
    sort: "-createdAt",
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const orders = data?.data?.orders ?? [];
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    setSearchParams(next);
  };

  const setPage = (nextPage: number) => {
    updateParams({ page: String(Math.max(1, Math.min(nextPage, pages))) });
  };

  const handleStatusChange = (status: string) => {
    updateParams({ status, page: "1" });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    updateParams({ search: value, page: "1" });
  };

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Orders"
      subtitle="View and manage your customer orders."
    >
      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div>
              <CardTitle>Your orders</CardTitle>
              <CardDescription>
                {total > 0
                  ? `${total} order${total === 1 ? "" : "s"} total`
                  : "No orders found."}
              </CardDescription>
            </div>
            <OrdersFilters
              search={searchInput}
              onSearchChange={handleSearchChange}
              statusFilter={statusFilter}
              onStatusFilterChange={handleStatusChange}
            />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              <span>Loading orders…</span>
            </div>
          ) : isError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 py-8 text-center text-sm text-rose-700">
              {error && typeof error === "object" && "message" in error
                ? String((error as { message: string }).message)
                : "Failed to load orders."}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
              <ShoppingCart className="h-12 w-12 opacity-50" />
              <p className="text-sm">
                {statusFilter || debouncedSearch
                  ? "No orders match your filters."
                  : "No orders yet."}
              </p>
            </div>
          ) : (
            <>
              <OrdersTable orders={orders} />
              <OrdersPagination
                page={page}
                pages={pages}
                total={total}
                limit={ITEMS_PER_PAGE}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

export default ArtisanOrdersPage;
