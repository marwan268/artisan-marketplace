import { useMutation } from "@tanstack/react-query";
import { resetPassword, type ResetPasswordInput } from "@/services/api/auth";

export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({ token, payload }: { token: string; payload: ResetPasswordInput }) =>
      resetPassword(token, payload),
  });
};
