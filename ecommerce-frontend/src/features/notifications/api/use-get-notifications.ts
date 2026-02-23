import { useQuery } from "@tanstack/react-query";

import { getNotifications } from "@/services/api/notifications";

export const useGetNotifications = (
  params?: { page?: number; limit?: number; unread?: boolean },
  enabled = true,
) => {
  return useQuery({
    queryKey: ["notifications", params ?? {}],
    queryFn: () => getNotifications(params),
    enabled,
  });
};
