import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct } from "@/services/api/products";

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      // Invalidate seller products list to refetch after deletion
      queryClient.invalidateQueries({ queryKey: ["artisan", "products"] });
    },
  });
};
