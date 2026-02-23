import { useQuery } from "@tanstack/react-query";

import { getUnreadNotificationsCount } from "@/services/api/notifications";

export const useGetUnreadNotificationsCount = (enabled = true) => {
  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getUnreadNotificationsCount,
    enabled,
    refetchInterval: 30_000,
  });
};
