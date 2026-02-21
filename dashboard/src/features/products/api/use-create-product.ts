import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct } from "@/services/api/products";

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      // Invalidate seller products list to refetch
      queryClient.invalidateQueries({ queryKey: ["artisan", "products"] });
    },
  });
};
