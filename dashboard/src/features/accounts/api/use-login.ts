import { useMutation } from "@tanstack/react-query";

import { login } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

export const useLogin = () =>
  useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (data.data?.user || data.token) {
        useAuthStore.getState().setAuth({
          token: data.token,
          user: data.data?.user,
        });
      }
    },
  });
