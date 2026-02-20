import { useMutation } from "@tanstack/react-query";

import { login, type AuthUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

const isAllowedDashboardUser = (user: AuthUser | undefined) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role !== "artisan") return false;
  return user.artisanVerificationStatus === "approved";
};

export const useLogin = () =>
  useMutation({
    mutationFn: async (payload: Parameters<typeof login>[0]) => {
      const data = await login(payload);
      const user = data.data?.user;

      if (!isAllowedDashboardUser(user)) {
        useAuthStore.getState().clearAuth();
        throw new Error(
          "Access denied. Dashboard is available only for admins and approved artisans.",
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
