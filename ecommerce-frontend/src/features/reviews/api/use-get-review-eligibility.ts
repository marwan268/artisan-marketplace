import { useQuery } from "@tanstack/react-query";

import { getReviewEligibility } from "@/services/api/reviews";

export const useGetReviewEligibility = (productId: string, enabled = true) => {
  return useQuery({
    queryKey: ["reviews", "eligibility", productId],
    queryFn: () => getReviewEligibility(productId),
    enabled: enabled && Boolean(productId),
    retry: false,
  });
};

