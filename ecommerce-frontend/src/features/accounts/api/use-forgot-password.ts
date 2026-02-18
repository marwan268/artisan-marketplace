import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "@/services/api/auth";

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: forgotPassword,
  });
};
