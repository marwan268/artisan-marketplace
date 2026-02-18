import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/services/api/users";

export const useGetCurrentUser = () => {
  return useQuery({
    queryKey: ["auth", "current-user"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        return null;
      }
      return getCurrentUser();
    },
    retry: false,
  });
};
