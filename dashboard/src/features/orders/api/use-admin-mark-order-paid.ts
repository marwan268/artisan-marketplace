import { useMutation, useQueryClient } from "@tanstack/react-query";

import { markAdminOrderAsPaid } from "@/services/api/orders";

export const useAdminMarkOrderPaid = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markAdminOrderAsPaid(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
