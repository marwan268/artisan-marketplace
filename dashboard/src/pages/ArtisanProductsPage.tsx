import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, LoaderCircle, Package } from "lucide-react";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGetArtisanProducts } from "@/features/products/api/use-get-artisan-products";
import { getCurrentUser } from "@/services/api/auth";
import type { Product } from "@/services/api/products";
import { useAuthStore } from "@/stores/auth.store";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import { cn } from "@/lib/utils";

const ITEMS_PER_PAGE = 20;

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  }).format(date);
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const LOW_STOCK_THRESHOLD = 5;

function getStockStatus(quantity: number): "in_stock" | "low_stock" | "out_of_stock" {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

function ArtisanProductsPage() {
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
  const sort = searchParams.get("sort") ?? "-createdAt";
  const search = searchParams.get("search") ?? "";
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const { data, isLoading, isError, error } = useGetArtisanProducts({
    page,
    limit: ITEMS_PER_PAGE,
    sort,
    ...(search ? { search } : {}),
  });

  const products = data?.data?.products ?? [];
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const hasNext = page < pages;
  const hasPrev = page > 1;

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(Math.max(1, Math.min(nextPage, pages))));
    setSearchParams(next);
  };

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Your products"
      subtitle="Manage your artisan product catalog. View and edit your listings."
    >
      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Your products</CardTitle>
              <CardDescription>
                {total > 0
                  ? `${total} product${total === 1 ? "" : "s"} in your catalog`
                  : "No products yet. Add your first listing as an artisan to get started."}
              </CardDescription>
            </div>
            <Input
              placeholder="Search your products…"
              className="max-w-xs"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onBlur={() => {
                const value = searchInput.trim();
                const next = new URLSearchParams(searchParams);
                if (value) next.set("search", value);
                else next.delete("search");
                next.delete("page");
                setSearchParams(next);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  (e.target as HTMLInputElement).blur();
                }
              }}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              <span>Loading your products…</span>
            </div>
          ) : isError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 py-8 text-center text-sm text-rose-700">
              {error && typeof error === "object" && "message" in error
                ? String((error as { message: string }).message)
                : "Failed to load your products."}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
              <Package className="h-12 w-12 opacity-50" />
              <p className="text-sm">No products found.</p>
              {search && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchParams((prev) => {
                      const next = new URLSearchParams(prev);
                      next.delete("search");
                      next.delete("page");
                      return next;
                    });
                  }}
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-border/70">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 bg-muted/30">
                      <th className="px-4 py-3 font-medium text-muted-foreground">Image</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Name</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Price</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Quantity</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Stock</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Categories</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Created</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <ArtisanProductTableRow key={product._id} product={product} />
                    ))}
                  </tbody>
                </table>
              </div>

              {pages > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-4">
                  <p className="text-xs text-muted-foreground">
                    Page {page} of {pages}
                    {total > 0 && (
                      <> · {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, total)} of {total}</>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={!hasPrev}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={!hasNext}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

function ArtisanProductTableRow({ product }: { product: Product }) {
  const imageUrl = product.images?.[0];
  const categoriesLabel = product.categories?.length
    ? product.categories.map((c) => c.name).join(", ")
    : "—";
  const stockStatus = getStockStatus(product.quantity);

  return (
    <tr className={cn("border-b border-border/50 hover:bg-muted/20")}>
      <td className="px-4 py-3">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-10 w-10 rounded object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
            <Package className="h-5 w-5" />
          </div>
        )}
      </td>
      <td className="px-4 py-3 font-medium text-foreground">{product.name}</td>
      <td className="px-4 py-3 text-muted-foreground">{formatPrice(product.price)}</td>
      <td className="px-4 py-3 text-muted-foreground">{product.quantity}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
            stockStatus === "in_stock" && "border-emerald-300 bg-emerald-50 text-emerald-700",
            stockStatus === "low_stock" && "border-amber-300 bg-amber-50 text-amber-700",
            stockStatus === "out_of_stock" && "border-rose-300 bg-rose-50 text-rose-700",
          )}
        >
          {stockStatus === "in_stock" && "In stock"}
          {stockStatus === "low_stock" && "Low stock"}
          {stockStatus === "out_of_stock" && "Out of stock"}
        </span>
      </td>
      <td className="max-w-[160px] truncate px-4 py-3 text-muted-foreground" title={categoriesLabel}>
        {categoriesLabel}
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(product.createdAt)}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="h-8 text-xs">
            Edit
          </Button>
          <Button variant="ghost" size="sm" className="h-8 text-xs text-rose-600 hover:text-rose-700">
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}

export default ArtisanProductsPage;
