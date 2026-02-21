import { useMutation, useQueryClient } from "@tanstack/react-query";

import { adminDeleteProduct } from "@/services/api/products";

export const useAdminDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminDeleteProduct,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
