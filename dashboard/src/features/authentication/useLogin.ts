import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login } from "@/services/apiAuth";
import { useAuth } from "@/context/AuthContext";

export function useLogin() {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuth();

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (data.token) setToken(data.token);
      setUser(data.data.user);
      navigate("/", { replace: true });
    },
  });
}
