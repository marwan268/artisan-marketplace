import { useQuery } from "@tanstack/react-query";
import {
  getSellerOrdersFiltered,
  type OrderQueryParams,
} from "@/services/api/orders";

export const useGetSellerOrders = (params?: OrderQueryParams) => {
  return useQuery({
    queryKey: ["artisan", "orders", params],
    queryFn: () => getSellerOrdersFiltered(params),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};
