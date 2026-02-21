import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProduct } from "@/services/api/products";

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: (_, variables) => {
      // Invalidate seller products list and specific product
      queryClient.invalidateQueries({ queryKey: ["artisan", "products"] });
      queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
    },
  });
};
