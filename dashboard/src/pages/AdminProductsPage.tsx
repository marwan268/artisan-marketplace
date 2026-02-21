import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AdminDeleteProductModal from "@/features/admin/products/components/AdminDeleteProductModal";
import AdminProductsFeedback from "@/features/admin/products/components/AdminProductsFeedback";
import AdminProductsFilters from "@/features/admin/products/components/AdminProductsFilters";
import AdminProductsPagination from "@/features/admin/products/components/AdminProductsPagination";
import AdminProductsStats from "@/features/admin/products/components/AdminProductsStats";
import AdminProductsTable from "@/features/admin/products/components/AdminProductsTable";
import { ITEMS_PER_PAGE, getStockStatus } from "@/features/admin/products/utils";
import { useAdminDeleteProduct } from "@/features/products/api/use-admin-delete-product";
import { useGetAdminProducts } from "@/features/products/api/use-get-admin-products";
import { getCurrentUser } from "@/services/api/auth";
import type { Product } from "@/services/api/products";
import { useAuthStore } from "@/stores/auth.store";

const FILTER_DEBOUNCE_MS = 350;

function AdminProductsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [deleteModalProduct, setDeleteModalProduct] = useState<Product | null>(null);

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const sort = searchParams.get("sort") ?? "-createdAt";
  const search = searchParams.get("search") ?? "";
  const sellerSearch = searchParams.get("sellerSearch") ?? "";
  const [searchInput, setSearchInput] = useState(search);
  const [sellerInput, setSellerInput] = useState(sellerSearch);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    setSellerInput(sellerSearch);
  }, [sellerSearch]);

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
  const fullName =
    `${effectiveUser?.firstName ?? ""} ${effectiveUser?.lastName ?? ""}`.trim() ||
    "Admin";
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

  const productsQuery = useGetAdminProducts({
    page,
    limit: ITEMS_PER_PAGE,
    sort,
    ...(search ? { search } : {}),
    ...(sellerSearch ? { sellerSearch } : {}),
  });

  const deleteProductMutation = useAdminDeleteProduct();

  if (!effectiveUser) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (effectiveUser.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const products = productsQuery.data?.data?.products ?? [];
  const total = productsQuery.data?.total ?? products.length;
  const pages = productsQuery.data?.pages ?? 1;
  const hasNext = page < pages;
  const hasPrev = page > 1;

  const lowStockCount = products.filter((product) => getStockStatus(product.quantity) === "low_stock").length;
  const outOfStockCount = products.filter((product) => getStockStatus(product.quantity) === "out_of_stock").length;

  const sellerCount = useMemo(() => {
    const ids = new Set(
      products
        .map((product) => {
          if (!product.seller || typeof product.seller === "string") return null;
          return product.seller._id;
        })
        .filter(Boolean),
    );

    return ids.size;
  }, [products]);

  const handleSearchInputChange = (value: string) => {
    setSearchInput(value);
    if (value.trim() && sellerInput) {
      setSellerInput("");
    }
  };

  const handleSellerInputChange = (value: string) => {
    setSellerInput(value);
    if (value.trim() && searchInput) {
      setSearchInput("");
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextSearch = searchInput.trim();
      const nextSellerSearch = sellerInput.trim();
      const currentSearch = searchParams.get("search") ?? "";
      const currentSellerSearch = searchParams.get("sellerSearch") ?? "";

      if (
        nextSearch === currentSearch &&
        nextSellerSearch === currentSellerSearch
      ) {
        return;
      }

      const next = new URLSearchParams(searchParams);

      if (nextSearch) next.set("search", nextSearch);
      else next.delete("search");

      if (nextSellerSearch) next.set("sellerSearch", nextSellerSearch);
      else next.delete("sellerSearch");

      next.delete("page");
      setSearchParams(next);
    }, FILTER_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput, sellerInput, searchParams, setSearchParams]);

  const handleSortChange = (nextSort: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("sort", nextSort);
    next.delete("page");
    setSearchParams(next);
  };

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(Math.max(1, Math.min(nextPage, pages))));
    setSearchParams(next);
  };

  const errorMessage =
    productsQuery.error && typeof productsQuery.error === "object" && "message" in productsQuery.error
      ? String((productsQuery.error as { message: string }).message)
      : "Failed to load products.";

  const confirmDelete = async () => {
    if (!deleteModalProduct) return;
    const productId = deleteModalProduct._id ?? deleteModalProduct.id;
    if (!productId) {
      setFeedback({ type: "error", text: "Product id is missing. Refresh and try again." });
      setDeleteModalProduct(null);
      return;
    }

    try {
      await deleteProductMutation.mutateAsync(productId);
      setFeedback({ type: "success", text: "Product deleted successfully." });
      setDeleteModalProduct(null);
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to delete product."
          : "Failed to delete product.";

      setFeedback({ type: "error", text: message });
    }
  };

  return (
    <DashboardShell
      role="admin"
      userName={fullName}
      onLogout={logout}
      title="Products"
      subtitle="Review marketplace listings and moderate products."
    >
      <AdminProductsFeedback feedback={feedback} />

      <AdminProductsStats
        total={total}
        lowStockCount={lowStockCount}
        outOfStockCount={outOfStockCount}
        sellerCount={sellerCount}
      />

      <Card className="mt-4 rounded-2xl border-border/70">
        <CardHeader>
          <CardTitle>Marketplace products</CardTitle>
          <CardDescription>Search, sort, and moderate active listings.</CardDescription>
        </CardHeader>

        <CardContent>
          <AdminProductsFilters
            searchInput={searchInput}
            sellerInput={sellerInput}
            sort={sort}
            onSearchInputChange={handleSearchInputChange}
            onSellerInputChange={handleSellerInputChange}
            onSortChange={handleSortChange}
          />

          <div className="mt-4">
            <AdminProductsTable
              products={products}
              isLoading={productsQuery.isPending}
              isError={productsQuery.isError}
              errorMessage={errorMessage}
              deletingProductId={
                deleteProductMutation.isPending && typeof deleteProductMutation.variables === "string"
                  ? deleteProductMutation.variables
                  : undefined
              }
              onDelete={setDeleteModalProduct}
            />
          </div>

          <AdminProductsPagination
            page={page}
            pages={pages}
            total={total}
            hasPrev={hasPrev}
            hasNext={hasNext}
            onPrevious={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
          />
        </CardContent>
      </Card>

      <AdminDeleteProductModal
        product={deleteModalProduct}
        isSubmitting={deleteProductMutation.isPending}
        onCancel={() => setDeleteModalProduct(null)}
        onConfirm={() => void confirmDelete()}
      />
    </DashboardShell>
  );
}

export default AdminProductsPage;
