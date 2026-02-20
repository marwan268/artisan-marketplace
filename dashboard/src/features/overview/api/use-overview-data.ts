import { useQuery } from "@tanstack/react-query";

import {
  getAdminOrders,
  getCategories,
  getMarketplaceProducts,
  getSellerOrders,
  getSellerProducts,
  getUsers,
} from "@/services/api/overview";

type OverviewRole = "admin" | "artisan";

export const useOverviewData = (
  role: OverviewRole,
  options?: { enableProtectedQueries?: boolean },
) => {
  const isAdmin = role === "admin";
  const enableProtectedQueries = options?.enableProtectedQueries ?? true;

  const adminOrdersQuery = useQuery({
    queryKey: ["overview", "admin", "orders"],
    queryFn: () =>
      getAdminOrders({
        page: 1,
        limit: 6,
        sort: "-createdAt",
      }),
    enabled: isAdmin && enableProtectedQueries,
    staleTime: 30_000,
  });

  const adminProductsQuery = useQuery({
    queryKey: ["overview", "admin", "products"],
    queryFn: () =>
      getMarketplaceProducts({
        page: 1,
        limit: 1,
      }),
    enabled: isAdmin && enableProtectedQueries,
    staleTime: 30_000,
  });

  const adminUsersQuery = useQuery({
    queryKey: ["overview", "admin", "users"],
    queryFn: getUsers,
    enabled: isAdmin && enableProtectedQueries,
    staleTime: 30_000,
  });

  const categoriesQuery = useQuery({
    queryKey: ["overview", "categories"],
    queryFn: getCategories,
    staleTime: 60_000,
  });

  const sellerOrdersQuery = useQuery({
    queryKey: ["overview", "artisan", "orders"],
    queryFn: getSellerOrders,
    enabled: !isAdmin && enableProtectedQueries,
    staleTime: 30_000,
  });

  const sellerProductsQuery = useQuery({
    queryKey: ["overview", "artisan", "products"],
    queryFn: () =>
      getSellerProducts({
        page: 1,
        limit: 1,
      }),
    enabled: !isAdmin && enableProtectedQueries,
    staleTime: 30_000,
  });

  return {
    adminOrdersQuery,
    adminProductsQuery,
    adminUsersQuery,
    categoriesQuery,
    sellerOrdersQuery,
    sellerProductsQuery,
  };
};

export type { OverviewRole };
