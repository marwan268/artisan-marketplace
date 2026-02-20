import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createOrder } from "@/services/api/orders";

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders", "my-orders"] });
    },
  });
};
