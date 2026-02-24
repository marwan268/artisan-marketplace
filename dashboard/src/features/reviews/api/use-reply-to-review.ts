import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addReplyToReview } from "@/services/api/reviews";

export const useReplyToReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      addReplyToReview(id, { comment }),
    onSuccess: (_data, variables) => {
      // Refresh the product's reviews so the new reply appears
      queryClient.invalidateQueries({
        queryKey: ["artisan", "product-reviews"],
        exact: false,
      });
      // Also invalidate any specific product-review query that includes this review if needed
      // (we already use broad key above)
      void variables;
    },
  });
};

