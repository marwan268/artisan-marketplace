import { useMutation } from "@tanstack/react-query";

import { resetPassword, type ResetPasswordInput } from "@/services/api/auth";

export const useResetPassword = () =>
  useMutation({
    mutationFn: ({ token, payload }: { token: string; payload: ResetPasswordInput }) =>
      resetPassword(token, payload),
  });
