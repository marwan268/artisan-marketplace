import { useMutation } from "@tanstack/react-query";

import { signup } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

export const useSignup = () =>
  useMutation({
    mutationFn: signup,
    onSuccess: (data) => {
      if (data.data?.user || data.token) {
        useAuthStore.getState().setAuth({
          token: data.token,
          user: data.data?.user,
        });
      }
    },
  });
