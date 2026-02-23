import { useQuery } from "@tanstack/react-query";

import { getAdminOrders, type OrderQueryParams } from "@/services/api/orders";

export const useGetAdminOrders = (params?: OrderQueryParams) => {
  return useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => getAdminOrders(params),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};
