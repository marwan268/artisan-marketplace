import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePassword } from "@/services/api/auth";

export const useUpdatePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePassword,
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    },
  });
};
