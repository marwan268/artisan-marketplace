import { useQuery } from "@tanstack/react-query";
import { verifyEmail } from "@/services/api/auth";

export const useVerifyEmail = (token?: string) => {
  return useQuery({
    queryKey: ["auth", "verify-email", token],
    queryFn: () => verifyEmail(token as string),
    enabled: Boolean(token),
    retry: false,
  });
};
