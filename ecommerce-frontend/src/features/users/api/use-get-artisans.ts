import { useQuery } from "@tanstack/react-query";

import { getArtisans } from "@/services/api/users";

export const useGetArtisans = () => {
  return useQuery({
    queryKey: ["users", "artisans"],
    queryFn: getArtisans,
  });
};
