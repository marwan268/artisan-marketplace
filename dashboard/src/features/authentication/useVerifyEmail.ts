import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { verifyEmail } from "@/services/apiAuth";
import { setToken } from "@/lib/authStorage";
import { useAuth } from "@/context/AuthContext";

export function useVerifyEmail(token: string) {
  const navigate = useNavigate();
  const { setToken: setAuthToken, setUser } = useAuth();

  return useMutation({
    mutationFn: () => verifyEmail(token),
    onSuccess: (data) => {
      if (data.token) {
        setToken(data.token);
        setAuthToken(data.token);
        if (data.data?.user) setUser(data.data.user);
      }
      navigate("/", { replace: true });
    },
  });
}
