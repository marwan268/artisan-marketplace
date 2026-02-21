import { useQuery } from "@tanstack/react-query";

import { getAllProducts, type QueryParams } from "@/services/api/products";

export const useGetAdminProducts = (params?: QueryParams) => {
  return useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => getAllProducts(params),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};
