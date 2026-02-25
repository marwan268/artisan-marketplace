import { useMutation } from "@tanstack/react-query";
import { changePassword, type ChangePasswordPayload } from "@/services/api/users";
import { useAuthStore } from "@/stores/auth.store";

export function useChangePassword() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => changePassword(payload),
    onSuccess: (data) => {
      if (data.token) {
        setAuth({ token: data.token });
      }
    },
  });
}
