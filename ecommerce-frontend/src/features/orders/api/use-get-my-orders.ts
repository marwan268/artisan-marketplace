import { useQuery } from "@tanstack/react-query";
import { getMyOrders } from "@/services/api/orders";

export const useGetMyOrders = () => {
  return useQuery({
    queryKey: ["orders", "my-orders"],
    queryFn: getMyOrders,
  });
};
