import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "@/services/apiAuth";

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: { email: string }) => forgotPassword(payload),
  });
}
