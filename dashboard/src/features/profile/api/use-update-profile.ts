import { useMutation } from "@tanstack/react-query";
import { updateProfile, type UpdateProfilePayload } from "@/services/api/users";
import { useAuthStore } from "@/stores/auth.store";

export function useUpdateProfile() {
  const updateUser = useAuthStore((s) => s.updateUser);

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
    onSuccess: (data) => {
      updateUser(data.data.user);
    },
  });
}
