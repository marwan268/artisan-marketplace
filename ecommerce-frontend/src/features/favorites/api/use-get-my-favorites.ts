import { useQuery } from "@tanstack/react-query";

import { getMyFavorites } from "@/services/api/favorites";

export const useGetMyFavorites = (enabled = true) => {
  return useQuery({
    queryKey: ["favorites", "me"],
    queryFn: getMyFavorites,
    enabled,
  });
};

