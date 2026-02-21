import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useCreateReview } from "@/features/reviews/api/use-create-review";
import { useGetReviewEligibility } from "@/features/reviews/api/use-get-review-eligibility";
import { useGetProductReviews } from "@/features/reviews/api/use-get-product-reviews";
import ReviewsListPanel, {
  type SortOption,
} from "@/features/reviews/components/ReviewsListPanel";
import ReviewsSummaryPanel from "@/features/reviews/components/ReviewsSummaryPanel";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ReviewsTab = "reviews" | "description";

interface ProductReviewsSectionProps {
  productId: string;
  description: string;
  sellerId?: string;
}

function ProductReviewsSection({
  productId,
  description,
  sellerId,
}: ProductReviewsSectionProps) {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState<ReviewsTab>("reviews");
  const [sortBy, setSortBy] = useState<SortOption>("-createdAt");
  const [page, setPage] = useState(1);
  const [isWriteDialogOpen, setIsWriteDialogOpen] = useState(false);
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;
  const canReply = Boolean(currentUser?._id && sellerId && currentUser._id === sellerId);
  const createReviewMutation = useCreateReview(productId);
  const { data: eligibilityResponse, isPending: isCheckingEligibility } =
    useGetReviewEligibility(productId, Boolean(currentUser?._id));
  const eligibility = eligibilityResponse?.data;

  const reviewFormSchema = z.object({
    rating: z.number().min(1).max(5),
    comment: z
      .string()
      .trim()
      .min(3, t("reviews.commentMin"))
      .max(1000, t("reviews.commentMax")),
  });

  type ReviewFormValues = z.infer<typeof reviewFormSchema>;

  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const { data, isPending } = useGetProductReviews(productId, {
    page,
    limit: 4,
    sort: sortBy,
  });

  const reviews = data?.data?.reviews ?? [];
  const statistics = data?.data?.statistics;
  const totalReviews = statistics?.totalReviews ?? 0;
  const averageRating = Number(statistics?.averageRating ?? 0).toFixed(1);
  const totalPages = Math.max(1, data?.pages ?? 1);
  const fromResult = totalReviews === 0 ? 0 : (page - 1) * 4 + 1;
  const toResult = Math.min(page * 4, totalReviews);

  const distribution = useMemo(
    () =>
      statistics?.ratingDistribution ??
      [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0, percentage: 0 })),
    [statistics?.ratingDistribution],
  );
  const { t: translateDynamic } = useBatchTranslation(
    [description],
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const handleWriteReviewClick = () => {
    if (!currentUser?._id) {
      toast.info(t("reviews.mustLoginToReview"));
      return;
    }

    if (isCheckingEligibility) return;

    if (eligibility?.canReview) {
      setIsWriteDialogOpen(true);
      return;
    }

    if (eligibility?.reason === "already_reviewed") {
      toast.info(t("reviews.alreadyReviewed"));
      return;
    }

    if (eligibility?.reason === "not_delivered") {
      toast.info(t("reviews.reviewAfterDelivery"));
      return;
    }

    toast.info(t("reviews.reviewAfterPurchase"));
  };

  const onSubmitReview = async (values: ReviewFormValues) => {
    try {
      await createReviewMutation.mutateAsync({
        product: productId,
        rating: values.rating,
        comment: values.comment,
      });
      toast.success(t("reviews.reviewSubmitted"));
      setIsWriteDialogOpen(false);
      reviewForm.reset({ rating: 5, comment: "" });
      setTab("reviews");
      setPage(1);
      setSortBy("-createdAt");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t("errors.generic"));
    }
  };

  return (
    <section className="mt-14 rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-6">
      <div className="border-b border-border">
        <div className="flex items-center gap-8">
          <button
            type="button"
            className={cn(
              "border-b-2 pb-3 text-sm transition sm:text-base",
              tab === "reviews"
                ? "border-foreground font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setTab("reviews")}
          >
            {t("reviews.ratingAndReviews")}
          </button>
          <button
            type="button"
            className={cn(
              "border-b-2 pb-3 text-sm transition sm:text-base",
              tab === "description"
                ? "border-foreground font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setTab("description")}
          >
            {t("reviews.description")}
          </button>
        </div>
      </div>

      {tab === "description" && (
        <div className="py-6 text-sm leading-7 text-muted-foreground">
          {translateDynamic(description)}
        </div>
      )}

      {tab === "reviews" && (
        <>
          <ReviewsSummaryPanel
            averageRating={averageRating}
            totalReviews={totalReviews}
            distribution={distribution}
            onWriteReview={handleWriteReviewClick}
            isWriteReviewPending={isCheckingEligibility || createReviewMutation.isPending}
          />

          <ReviewsListPanel
            productId={productId}
            canReply={canReply}
            reviews={reviews}
            isPending={isPending}
            fromResult={fromResult}
            toResult={toResult}
            totalReviews={totalReviews}
            sortBy={sortBy}
            totalPages={totalPages}
            page={page}
            onSortChange={(value) => {
              setSortBy(value);
              setPage(1);
            }}
            onPrev={() => setPage((prev) => Math.max(1, prev - 1))}
            onNext={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          />
        </>
      )}

      <Dialog open={isWriteDialogOpen} onOpenChange={setIsWriteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("reviews.writeReview")}</DialogTitle>
            <DialogDescription>{t("reviews.shareThoughts")}</DialogDescription>
          </DialogHeader>

          <form
            id="write-review-form"
            className="space-y-4"
            onSubmit={reviewForm.handleSubmit(onSubmitReview)}
          >
            <div className="space-y-2">
              <Label>{t("reviews.ratingLabel")}</Label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= reviewForm.watch("rating");
                  return (
                    <button
                      key={`review-rating-${value}`}
                      type="button"
                      onClick={() => reviewForm.setValue("rating", value)}
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-full border transition",
                        active
                          ? "border-amber-500 bg-amber-500/15 text-amber-600"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
              {reviewForm.formState.errors.rating && (
                <p className="text-xs text-destructive">
                  {reviewForm.formState.errors.rating.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="write-review-comment">{t("reviews.commentLabel")}</Label>
              <Textarea
                id="write-review-comment"
                rows={5}
                placeholder={t("reviews.commentPlaceholder")}
                {...reviewForm.register("comment")}
              />
              {reviewForm.formState.errors.comment && (
                <p className="text-xs text-destructive">
                  {reviewForm.formState.errors.comment.message}
                </p>
              )}
            </div>
          </form>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsWriteDialogOpen(false)}
              disabled={createReviewMutation.isPending}
            >
              {t("settings.cancel")}
            </Button>
            <Button
              type="submit"
              form="write-review-form"
              disabled={createReviewMutation.isPending}
            >
              {createReviewMutation.isPending
                ? t("auth.sending")
                : t("reviews.submitReview")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default ProductReviewsSection;
