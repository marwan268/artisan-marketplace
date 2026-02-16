import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCurrentUser } from "@/services/apiUsers";
import { useAuth } from "@/context/AuthContext";

export function useDeleteCurrentUser() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCurrentUser,
    onSuccess: () => {
      logout();
      queryClient.removeQueries({ queryKey: ["user"] });
      navigate("/login", { replace: true });
    },
  });
}
