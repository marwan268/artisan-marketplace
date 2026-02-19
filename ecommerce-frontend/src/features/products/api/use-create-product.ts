import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct } from "@/services/api/products";

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};
