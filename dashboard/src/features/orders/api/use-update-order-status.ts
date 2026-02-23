import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateOrderStatus, type OrderStatus } from "@/services/api/orders";

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: { id: string; status: OrderStatus; notes?: string }) =>
      updateOrderStatus(vars),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["artisan", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
