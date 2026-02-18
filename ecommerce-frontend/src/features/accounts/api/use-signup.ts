import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup } from "@/services/api/auth";

export const useSignup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signup,
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    },
  });
};
