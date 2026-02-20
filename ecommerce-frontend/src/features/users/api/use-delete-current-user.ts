import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCurrentUser } from "@/services/api/users";

export const useDeleteCurrentUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCurrentUser,
    onSuccess: () => {
      queryClient.setQueryData(["auth", "current-user"], null);
      queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    },
  });
};
