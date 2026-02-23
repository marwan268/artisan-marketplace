import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createReview, type CreateReviewInput } from "@/services/api/reviews";

export const useCreateReview = (productId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReviewInput) => createReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reviews", "my-reviews"],
      });
      queryClient.invalidateQueries({
        queryKey: ["reviews", "product", productId],
      });
      queryClient.invalidateQueries({
        queryKey: ["reviews", "eligibility", productId],
      });
    },
  });
};

