import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  updateOrderShippingAddress,
  type UpdateOrderShippingAddressInput,
} from "@/services/api/orders";

export const useUpdateOrderShippingAddress = (orderId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateOrderShippingAddressInput) =>
      updateOrderShippingAddress(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders", "my-orders"] });
    },
  });
};
