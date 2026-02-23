import { useQuery } from "@tanstack/react-query";
import { getOrderById } from "@/services/api/orders";

export const useGetOrder = (id: string | undefined) => {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrderById(id!),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
};
