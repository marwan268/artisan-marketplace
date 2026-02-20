import { useMutation } from "@tanstack/react-query";
import { resendVerificationEmail } from "@/services/api/auth";

export const useResendVerification = () => {
  return useMutation({
    mutationFn: resendVerificationEmail,
  });
};
