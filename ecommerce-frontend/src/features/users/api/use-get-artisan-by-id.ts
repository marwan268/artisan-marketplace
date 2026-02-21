import { useQuery } from "@tanstack/react-query";

import { getArtisanById } from "@/services/api/users";

export const useGetArtisanById = (artisanId: string) => {
  return useQuery({
    queryKey: ["users", "artisan", artisanId],
    queryFn: () => getArtisanById(artisanId),
    enabled: Boolean(artisanId),
  });
};
