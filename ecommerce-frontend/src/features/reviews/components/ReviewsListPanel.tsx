import { ChevronDown } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  formatReviewDate,
  getReviewUser,
  renderStars,
} from "@/features/reviews/components/review-ui.utils";
import type { Review } from "@/services/api/reviews";

export type SortOption = "-createdAt" | "createdAt" | "-rating" | "rating";

interface ReviewsListPanelProps {
  reviews: Review[];
  isPending: boolean;
  fromResult: number;
  toResult: number;
  totalReviews: number;
  sortBy: SortOption;
  totalPages: number;
  page: number;
  onSortChange: (value: SortOption) => void;
  onPrev: () => void;
  onNext: () => void;
}

function ReviewsListPanel({
  reviews,
  isPending,
  fromResult,
  toResult,
  totalReviews,
  sortBy,
  totalPages,
  page,
  onSortChange,
  onPrev,
  onNext,
}: ReviewsListPanelProps) {
  return (
    <div className="pt-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-semibold text-foreground">Review List</h4>
          <p className="text-sm text-muted-foreground">
            Showing {fromResult}-{toResult} of {totalReviews} results
          </p>
        </div>

        <div className="inline-flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <label className="relative">
            <select
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className="h-10 appearance-none rounded-full border border-border bg-background px-4 pr-9 text-sm text-foreground"
            >
              <option value="-createdAt">Newest</option>
              <option value="createdAt">Oldest</option>
              <option value="-rating">Highest rating</option>
              <option value="rating">Lowest rating</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </label>
        </div>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">Loading reviews...</p>}

      {!isPending && reviews.length === 0 && (
        <p className="text-sm text-muted-foreground">No reviews yet for this product.</p>
      )}

      <div className="space-y-5">
        {reviews.map((review) => {
          const user = getReviewUser(review);
          const fullName = user ? `${user.firstName} ${user.lastName}` : "Customer";
          const initials = user
            ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
            : "CU";

          return (
            <article
              key={review._id}
              className="rounded-xl border border-border/70 p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Avatar className="h-11 w-11">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-medium text-foreground">{fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {review.isVerifiedPurchase ? "(Verified)" : "(Customer)"}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formatReviewDate(review.createdAt)}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-1">
                {renderStars(review.rating)}
                <span className="ml-1 text-sm text-muted-foreground">
                  {Number(review.rating).toFixed(1)}
                </span>
              </div>

              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {review.comment || "No comment provided."}
              </p>

              {review.images && review.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {review.images.slice(0, 5).map((image, index) => (
                    <div
                      key={`${review._id}-img-${index}`}
                      className="aspect-square overflow-hidden rounded-lg border border-border/70 bg-muted"
                    >
                      <img
                        src={image}
                        alt={`Review image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onPrev} disabled={page <= 1}>
            Prev
          </Button>
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={onNext}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default ReviewsListPanel;
