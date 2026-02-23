import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markOrderAsPaid } from "@/services/api/orders";

export const useMarkOrderPaid = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markOrderAsPaid(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["artisan", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
