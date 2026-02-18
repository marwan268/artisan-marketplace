import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCurrentUser } from "@/services/api/users";

export const useUpdateCurrentUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCurrentUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    },
  });
};
