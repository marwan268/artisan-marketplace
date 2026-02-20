import { useQuery } from "@tanstack/react-query";
import { getProductReviews } from "@/services/api/reviews";

export const useGetProductReviews = (
  productId: string,
  params?: { page?: number; limit?: number; sort?: string },
) => {
  return useQuery({
    queryKey: ["reviews", "product", productId, params],
    queryFn: () => getProductReviews(productId, params),
    enabled: Boolean(productId),
  });
};
