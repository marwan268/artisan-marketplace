import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCurrentUser, type UpdateCurrentUserPayload } from "@/services/apiUsers";
import { useAuth } from "@/context/AuthContext";

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation({
    mutationFn: (payload: UpdateCurrentUserPayload) => updateCurrentUser(payload),
    onSuccess: (data) => {
      if (data.data?.user) setUser(data.data.user);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}
