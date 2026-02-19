import { useQuery } from "@tanstack/react-query";

import { getOrderById } from "@/services/api/orders";

export const useGetOrder = (id: string) => {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => getOrderById(id),
    enabled: Boolean(id),
  });
};
