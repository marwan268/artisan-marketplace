import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateReview } from "@/services/api/reviews";

export const useUpdateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: unknown }) =>
      updateReview(id, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", "my-reviews"] });
      const reviewProduct = response.data.review.product;
      const productId =
        typeof reviewProduct === "string"
          ? reviewProduct
          : reviewProduct?._id || reviewProduct?.id;
      if (productId) {
        queryClient.invalidateQueries({
          queryKey: ["reviews", "product", productId],
        });
        queryClient.invalidateQueries({
          queryKey: ["reviews", "eligibility", productId],
        });
      }
    },
  });
};

