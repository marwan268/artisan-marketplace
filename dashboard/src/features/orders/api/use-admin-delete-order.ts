import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteAdminOrder } from "@/services/api/orders";

export const useAdminDeleteOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAdminOrder(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
