import { useQuery } from "@tanstack/react-query";
import { getProductById } from "@/services/api/products";

export const useGetProduct = (id: string) => {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => getProductById(id),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
};
