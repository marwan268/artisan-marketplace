import { useQuery } from "@tanstack/react-query";
import { getCategory } from "@/services/api/categories";

export const useGetCategory = (id: string) => {
  return useQuery({
    queryKey: ["category", id],
    queryFn: () => getCategory(id),
    enabled: Boolean(id),
  });
};
