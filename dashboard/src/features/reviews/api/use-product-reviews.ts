import { useQuery } from "@tanstack/react-query";
import { getProductReviews } from "@/services/api/reviews";

export const useProductReviews = (productId: string | undefined, enabled: boolean) => {
  return useQuery({
    queryKey: ["artisan", "product-reviews", productId],
    queryFn: () => getProductReviews(productId as string, { sort: "-createdAt" }),
    enabled: Boolean(productId) && enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};

