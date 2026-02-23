import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteReview } from "@/services/api/reviews";

export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string }) => deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", "my-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["reviews", "product"] });
      queryClient.invalidateQueries({ queryKey: ["reviews", "eligibility"] });
    },
  });
};

