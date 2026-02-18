import { useQuery } from "@tanstack/react-query";
import { getProductReviews } from "@/services/api/reviews";

export const useGetProductReviews = (productId: string) => {
  return useQuery({
    queryKey: ["reviews", "product", productId],
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });
};
