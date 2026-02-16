import { useMutation } from "@tanstack/react-query";
import { resendVerification, type ResendVerificationPayload } from "@/services/apiAuth";

export function useResendVerification() {
  return useMutation({
    mutationFn: (payload: ResendVerificationPayload) => resendVerification(payload),
  });
}
