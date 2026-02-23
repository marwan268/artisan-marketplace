import { LoaderCircle, MessageSquareText, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AdminReview } from "@/services/api/reviews";

interface ReviewsTableProps {
  reviews: AdminReview[];
  isPending: boolean;
  isError: boolean;
  viewingReviewId?: string;
  deletingReviewId?: string;
  onView: (review: AdminReview) => void;
  onDelete: (review: AdminReview) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "short" }).format(date);
};

const getReviewId = (review: AdminReview) => review.id ?? review._id ?? "";

function ReviewsTable({
  reviews,
  isPending,
  isError,
  viewingReviewId,
  deletingReviewId,
  onView,
  onDelete,
}: ReviewsTableProps) {
  if (isPending) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <LoaderCircle className="size-4 animate-spin" />
          Loading reviews...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        Failed to load reviews.
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        No reviews found for this filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/70">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">Review</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Product</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Artisan</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Reviewer</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Rating</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Created</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => {
            const reviewId = getReviewId(review);
            const isViewing = viewingReviewId === reviewId;
            const isDeleting = deletingReviewId === reviewId;
            const commentPreview = review.comment?.trim()
              ? review.comment.trim()
              : "No comment provided.";
            const userLabel =
              `${review.user?.firstName ?? ""} ${review.user?.lastName ?? ""}`.trim() ||
              review.user?.email ||
              "Unknown user";
            const artisanLabel =
              `${review.artisan?.firstName ?? ""} ${review.artisan?.lastName ?? ""}`.trim() ||
              review.artisan?.email ||
              "Unknown artisan";

            return (
              <tr key={reviewId || `${review.product?.name}-${review.createdAt}`} className="border-b border-border/50 hover:bg-muted/20">
                <td className="max-w-[340px] px-4 py-3 text-muted-foreground">
                  <p className="line-clamp-2">{commentPreview}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{review.product?.name ?? "-"}</td>
                <td className="px-4 py-3 text-muted-foreground">{artisanLabel}</td>
                <td className="px-4 py-3 text-muted-foreground">{userLabel}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                    <Star className="size-3 fill-current" />
                    {review.rating.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(review.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => onView(review)} disabled={isViewing}>
                      {isViewing && <LoaderCircle className="size-4 animate-spin" />}
                      <MessageSquareText className="size-4" />
                      View
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      onClick={() => onDelete(review)}
                      disabled={isDeleting}
                    >
                      {isDeleting && <LoaderCircle className="size-4 animate-spin" />}
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ReviewsTable;
