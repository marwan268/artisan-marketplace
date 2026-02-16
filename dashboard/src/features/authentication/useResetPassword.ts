import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { resetPassword, type ResetPasswordPayload } from "@/services/apiAuth";
import { setToken } from "@/lib/authStorage";
import { useAuth } from "@/context/AuthContext";

export function useResetPassword(token: string) {
  const navigate = useNavigate();
  const { setToken: setAuthToken, setUser } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPassword(token, payload),
    onSuccess: (data) => {
      if (data.token) {
        setToken(data.token);
        setAuthToken(data.token);
        if (data.data?.user) setUser(data.data.user);
      }
      queryClient.invalidateQueries({ queryKey: ["user"] });
      navigate("/", { replace: true });
    },
  });
}
