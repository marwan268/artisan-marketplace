import { useQuery } from "@tanstack/react-query";
import { getSellerProducts, type QueryParams } from "@/services/api/products";

/** Fetches the current artisan's (seller's) products. Used only in artisan dashboard. */
export const useGetArtisanProducts = (params?: QueryParams) => {
  return useQuery({
    queryKey: ["artisan", "products", params],
    queryFn: () => getSellerProducts(params),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};
