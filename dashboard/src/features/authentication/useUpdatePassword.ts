import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePassword, type UpdatePasswordPayload } from "@/services/apiAuth";
import { setToken } from "@/lib/authStorage";
import { useAuth } from "@/context/AuthContext";

export function useUpdatePassword() {
  const queryClient = useQueryClient();
  const { setToken: setAuthToken, setUser } = useAuth();

  return useMutation({
    mutationFn: updatePassword,
    onSuccess: (data) => {
      if (data.token) {
        setToken(data.token);
        setAuthToken(data.token);
        if (data.data?.user) setUser(data.data.user);
      }
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}
