import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toggleMyFavorite } from "@/services/api/favorites";

export const useToggleMyFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleMyFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites", "me"] });
    },
  });
};

