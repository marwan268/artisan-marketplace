import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "@/services/api/auth";

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    },
  });
};
