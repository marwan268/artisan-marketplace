import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Heart, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import {
  formatReviewDate,
  getReviewUser,
  renderStars,
} from "@/features/reviews/components/review-ui.utils";
import { getApiErrorMessage } from "@/services/api/errors";
import { addReplyToReview, toggleLikeReview } from "@/services/api/reviews";
import type { Review } from "@/services/api/reviews";

export type SortOption = "-createdAt" | "createdAt" | "-rating" | "rating";

interface ReviewsListPanelProps {
  productId: string;
  canReply: boolean;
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
  productId,
  canReply,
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
  const queryClient = useQueryClient();
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;
  const currentUserId = currentUser?._id;
  const hasAuthToken = Boolean(localStorage.getItem("token"));

  const refreshReviews = () =>
    queryClient.invalidateQueries({
      queryKey: ["reviews", "product", productId],
    });

  const likeMutation = useMutation({
    mutationFn: (reviewId: string) => toggleLikeReview(reviewId),
    onSuccess: () => {
      refreshReviews();
    },
    onError: (error: unknown) => {
      const message = getApiErrorMessage(error, "Failed to update like.");
      if (
        message.toLowerCase().includes("invalid token") ||
        message.toLowerCase().includes("no longer exists")
      ) {
        toast.error("Session expired after reseed. Please log in again.");
        return;
      }
      toast.error(message);
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ reviewId, comment }: { reviewId: string; comment: string }) =>
      addReplyToReview(reviewId, { comment }),
    onSuccess: (_data, variables) => {
      setReplyDrafts((prev) => ({ ...prev, [variables.reviewId]: "" }));
      setOpenReplyId(null);
      toast.success("Reply added successfully.");
      refreshReviews();
    },
    onError: (error: unknown) => {
      const message = getApiErrorMessage(error, "Failed to add reply.");
      if (
        message.toLowerCase().includes("invalid token") ||
        message.toLowerCase().includes("no longer exists")
      ) {
        toast.error("Session expired after reseed. Please log in again.");
        return;
      }
      toast.error(message);
    },
  });

  const handleLike = (reviewId: string) => {
    if (!hasAuthToken) {
      toast.info("Please log in to like reviews.");
      return;
    }
    likeMutation.mutate(reviewId);
  };

  const handleReplySubmit = (reviewId: string) => {
    if (!hasAuthToken) {
      toast.info("Please log in to reply.");
      return;
    }
    if (!canReply) {
      toast.info("Only the product artisan can reply to reviews.");
      return;
    }
    const comment = (replyDrafts[reviewId] ?? "").trim();
    if (!comment) {
      toast.error("Reply comment is required.");
      return;
    }
    replyMutation.mutate({ reviewId, comment });
  };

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
          const reviewId = review._id ?? review.id ?? "";
          if (!reviewId) return null;
          const user = getReviewUser(review);
          const fullName = user ? `${user.firstName} ${user.lastName}` : "Customer";
          const initials = user
            ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
            : "CU";
          const likesCount = review.likes?.length ?? 0;
          const isLikedByCurrentUser = Boolean(
            currentUserId && review.likes?.includes(currentUserId),
          );
          const reviewReplies = review.replies ?? [];
          const showReplyInput = openReplyId === reviewId;

          return (
            <article
              key={reviewId}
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

              <div className="mt-3 flex items-center gap-3">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-muted-foreground hover:text-foreground"
                  onClick={() => handleLike(reviewId)}
                  disabled={likeMutation.isPending}
                >
                  <Heart
                    className={
                      isLikedByCurrentUser
                        ? "h-4 w-4 fill-rose-500 text-rose-500"
                        : "h-4 w-4"
                    }
                  />
                  {likesCount}
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                  onClick={() => {
                    if (!canReply) {
                      toast.info("Only the product artisan can reply to reviews.");
                      return;
                    }
                    setOpenReplyId((prev) => (prev === reviewId ? null : reviewId));
                  }}
                  disabled={!canReply}
                >
                  <MessageSquare className="h-4 w-4" />
                  Reply
                </Button>
              </div>

              {review.images && review.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {review.images.slice(0, 5).map((image, index) => (
                    <div
                      key={`${reviewId}-img-${index}`}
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

              {reviewReplies.length > 0 && (
                <div className="mt-4 space-y-2 rounded-lg bg-muted/50 p-3">
                  {reviewReplies.map((reply, index) => {
                    const replyUser =
                      typeof reply.user === "string" ? null : reply.user;
                    const replyName = replyUser
                      ? `${replyUser.firstName} ${replyUser.lastName}`
                      : "User";
                    return (
                      <div key={`${reviewId}-reply-${index}`} className="text-sm">
                        <span className="font-medium text-foreground">{replyName}: </span>
                        <span className="text-muted-foreground">{reply.comment}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {showReplyInput && (
                <div className="mt-3 flex items-center gap-2">
                  <Input
                    value={replyDrafts[reviewId] ?? ""}
                    onChange={(event) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [reviewId]: event.target.value,
                      }))
                    }
                    placeholder="Write your reply..."
                    className="h-9"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleReplySubmit(reviewId)}
                    disabled={replyMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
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
