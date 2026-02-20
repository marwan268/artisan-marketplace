import { useQuery } from "@tanstack/react-query";
import { getAllProducts, type QueryParams } from "@/services/api/products";

export const useGetProducts = (params?: QueryParams) => {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => getAllProducts(params),
  });
};
