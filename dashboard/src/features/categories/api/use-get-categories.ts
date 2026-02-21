import { useQuery } from "@tanstack/react-query";
import { getCategories } from "@/services/api/categories";

export const useGetCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 60_000,
  });
};
