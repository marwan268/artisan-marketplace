import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Heart, MessageSquare, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useDeleteReview } from "@/features/reviews/api/use-delete-review";
import { useUpdateReview } from "@/features/reviews/api/use-update-review";
import {
  formatReviewDate,
  getReviewUser,
  renderStars,
} from "@/features/reviews/components/review-ui.utils";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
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
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language || "en";
  const isRtl = lang === "ar";
  const queryClient = useQueryClient();
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState<string>("");
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;
  const currentUserId = currentUser?._id;
  const hasAuthToken = Boolean(localStorage.getItem("token"));
  const updateReviewMutation = useUpdateReview();
  const deleteReviewMutation = useDeleteReview();
  const dynamicTexts = useMemo(() => {
    const texts: string[] = [];
    reviews.forEach((review) => {
      if (review.comment) texts.push(review.comment);
      (review.replies ?? []).forEach((reply) => {
        if (reply.comment) texts.push(reply.comment);
      });
    });
    return texts;
  }, [reviews]);
  const { t: translateDynamic } = useBatchTranslation(
    dynamicTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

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
      const message = getApiErrorMessage(error, "errors.failedToggleLike");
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
      const message = getApiErrorMessage(error, "errors.failedAddReply");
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

  const openEditDialog = (review: Review) => {
    setEditingReview(review);
    setEditRating(Number(review.rating ?? 5));
    setEditComment(review.comment ?? "");
  };

  const closeEditDialog = () => {
    setEditingReview(null);
    setEditRating(5);
    setEditComment("");
  };

  const handleUpdateReview = async () => {
    const reviewId = editingReview?._id ?? editingReview?.id;
    const normalizedComment = editComment.trim();
    if (!reviewId) return;
    if (editRating < 1 || editRating > 5) {
      toast.error(t("reviews.ratingStep"));
      return;
    }
    if (normalizedComment.length < 3) {
      toast.error(t("reviews.commentMin"));
      return;
    }

    try {
      await updateReviewMutation.mutateAsync({
        id: reviewId,
        payload: { rating: editRating, comment: normalizedComment },
      });
      toast.success(t("reviews.reviewUpdated"));
      closeEditDialog();
      refreshReviews();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "errors.generic"));
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReviewMutation.mutateAsync({ id: reviewId });
      toast.success(t("reviews.reviewDeleted"));
      refreshReviews();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "errors.generic"));
    }
  };

  return (
    <div className="pt-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-semibold text-foreground">{t("reviews.reviewList")}</h4>
          <p className="text-sm text-muted-foreground">
            {t("reviews.showingResults", {
              from: fromResult,
              to: toResult,
              total: totalReviews,
            })}
          </p>
        </div>

        <div className="inline-flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t("reviews.sortBy")}</span>
          <label className="relative">
            <select
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className="h-10 appearance-none rounded-full border border-border bg-background px-4 pr-9 text-sm text-foreground"
            >
              <option value="-createdAt">{t("reviews.newest")}</option>
              <option value="createdAt">{t("reviews.oldest")}</option>
              <option value="-rating">{t("reviews.highestRating")}</option>
              <option value="rating">{t("reviews.lowestRating")}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </label>
        </div>
      </div>

      {isPending && (
        <p className="text-sm text-muted-foreground">{t("reviews.loadingReviews")}</p>
      )}

      {!isPending && reviews.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("reviews.noReviews")}</p>
      )}

      <div className="space-y-5">
        {reviews.map((review) => {
          const reviewId = review._id ?? review.id ?? "";
          if (!reviewId) return null;
          const user = getReviewUser(review);
          const fullName = user
            ? `${user.firstName} ${user.lastName}`
            : t("reviews.customer");
          const initials = user
            ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
            : "CU";
          const likesCount = review.likes?.length ?? 0;
          const isLikedByCurrentUser = Boolean(
            currentUserId && review.likes?.includes(currentUserId),
          );
          const isOwner =
            Boolean(currentUserId) &&
            typeof review.user !== "string" &&
            review.user?._id === currentUserId;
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
                      {review.isVerifiedPurchase
                        ? t("reviews.verified")
                        : t("reviews.customerTag")}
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
                {review.comment
                  ? translateDynamic(review.comment)
                  : t("reviews.noComment")}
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
                  {t("reviews.reply")}
                </Button>

                {isOwner && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 px-2"
                      onClick={() => openEditDialog(review)}
                    >
                      {t("reviews.editReview")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      className="h-8 px-2"
                      onClick={() => handleDeleteReview(reviewId)}
                      disabled={deleteReviewMutation.isPending}
                    >
                      {t("reviews.deleteReview")}
                    </Button>
                  </>
                )}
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
                        <span className="text-muted-foreground">
                          {translateDynamic(reply.comment)}
                        </span>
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
                    placeholder={t("reviews.replyPlaceholder")}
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
            {t("reviews.prev")}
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
            {t("reviews.next")}
          </Button>
        </div>
      )}

      <Dialog open={Boolean(editingReview)} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent
          dir={isRtl ? "rtl" : "ltr"}
          className={`sm:max-w-md ${isRtl ? "text-right" : "text-left"}`}
        >
          <DialogHeader className={isRtl ? "text-right sm:text-right" : ""}>
            <DialogTitle>{t("reviews.editReview")}</DialogTitle>
            <DialogDescription>{t("reviews.shareThoughts")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("reviews.ratingLabel")}</Label>
              <Stack spacing={1}>
                <div dir="ltr" className="inline-flex">
                  <Rating
                    name="product-list-edit-review-rating"
                    value={editRating}
                    precision={0.5}
                    sx={{ direction: "ltr" }}
                    onChange={(_, value) => setEditRating(value ?? 1)}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{editRating} / 5</p>
              </Stack>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-list-edit-review-comment">
                {t("reviews.commentLabel")}
              </Label>
              <Textarea
                id="product-list-edit-review-comment"
                rows={5}
                placeholder={t("reviews.commentPlaceholder")}
                value={editComment}
                onChange={(event) => setEditComment(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeEditDialog}>
              {t("settings.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleUpdateReview}
              disabled={updateReviewMutation.isPending}
            >
              {updateReviewMutation.isPending
                ? t("auth.sending")
                : t("reviews.saveReview")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ReviewsListPanel;
