import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateAdminOrderStatus, type OrderStatus } from "@/services/api/orders";

export const useAdminUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: { id: string; status: OrderStatus; notes?: string }) =>
      updateAdminOrderStatus(vars),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
