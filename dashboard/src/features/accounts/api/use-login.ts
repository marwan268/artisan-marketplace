import { useMutation } from "@tanstack/react-query";

import { login } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

const isDashboardRole = (role: string | undefined): role is "admin" | "artisan" =>
  role === "admin" || role === "artisan";

export const useLogin = () =>
  useMutation({
    mutationFn: async (payload: Parameters<typeof login>[0]) => {
      const data = await login(payload);
      const role = data.data?.user?.role;

      if (!isDashboardRole(role)) {
        useAuthStore.getState().clearAuth();
        throw new Error(
          "Access denied. Dashboard is available only for admins and artisans.",
        );
      }

      return data;
    },
    onSuccess: (data) => {
      if (data.data?.user || data.token) {
        useAuthStore.getState().setAuth({
          token: data.token,
          user: data.data?.user,
        });
      }
    },
  });
