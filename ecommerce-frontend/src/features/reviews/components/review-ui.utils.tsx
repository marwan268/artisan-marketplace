import { Star } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Review } from "@/services/api/reviews";

export const renderStars = (rating: number, size = "h-4 w-4") =>
  Array.from({ length: 5 }, (_, index) => {
    const full = rating >= index + 1;
    const half = !full && rating >= index + 0.5;

    return (
      <span key={`${rating}-${index}`} className={cn("relative inline-flex", size)}>
        <Star className={cn("absolute inset-0 fill-transparent text-muted-foreground/40", size)} />
        {(full || half) && (
          <span
            className={cn("absolute inset-y-0 left-0 overflow-hidden", full ? "w-full" : "w-1/2")}
          >
            <Star className={cn("fill-amber-400 text-amber-400", size)} />
          </span>
        )}
      </span>
    );
  });

export const getReviewUser = (review: Review) =>
  typeof review.user === "string" ? null : review.user;

export const formatReviewDate = (date?: string) => {
  if (!date) return "";
  const createdAt = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 1) return "Today";
  if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;
};
