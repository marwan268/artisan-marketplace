import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { signUp } from "@/services/apiAuth";
import { setToken } from "@/lib/authStorage";

export function useSignup() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signUp,
    onSuccess: (data) => {
      if (data.token) setToken(data.token);
      navigate("/", { replace: true });
    },
  });
}