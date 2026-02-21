import { useQuery } from "@tanstack/react-query";

import { getMyReviews } from "@/services/api/reviews";

export const useGetMyReviews = () => {
  return useQuery({
    queryKey: ["reviews", "my-reviews"],
    queryFn: getMyReviews,
  });
};

