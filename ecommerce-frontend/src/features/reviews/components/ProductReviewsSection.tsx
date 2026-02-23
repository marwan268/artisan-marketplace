import { useEffect, useMemo, useState } from "react";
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
import { Upload, X } from "lucide-react";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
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
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;
  const canReply = Boolean(
    currentUser?._id && sellerId && currentUser._id === sellerId,
  );
  const createReviewMutation = useCreateReview(productId);
  const { data: eligibilityResponse, isPending: isCheckingEligibility } =
    useGetReviewEligibility(productId, Boolean(currentUser?._id));
  const eligibility = eligibilityResponse?.data;

  const reviewFormSchema = z.object({
    rating: z
      .number()
      .min(1)
      .max(5)
      .refine((value) => Number.isInteger(value * 2), t("reviews.ratingStep")),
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
        images: reviewImages,
      });
      toast.success(t("reviews.reviewSubmitted"));
      setIsWriteDialogOpen(false);
      setReviewImages([]);
      reviewForm.reset({ rating: 5, comment: "" });
      setTab("reviews");
      setPage(1);
      setSortBy("-createdAt");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t("errors.generic"));
    }
  };

  const reviewImagePreviews = useMemo(
    () => reviewImages.map((file) => URL.createObjectURL(file)),
    [reviewImages],
  );

  useEffect(() => {
    return () => {
      reviewImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [reviewImagePreviews]);

  const handleReviewImagesChange = (files: FileList | null) => {
    if (!files) return;
    const remainingSlots = Math.max(0, 5 - reviewImages.length);
    if (remainingSlots === 0) {
      toast.info(t("reviews.imagesLimitReached"));
      return;
    }
    const picked = Array.from(files).slice(0, remainingSlots);
    setReviewImages((prev) => [...prev, ...picked].slice(0, 5));
  };

  const clearReviewImages = () => setReviewImages([]);

  const removeReviewImage = (index: number) => {
    setReviewImages((prev) => prev.filter((_, idx) => idx !== index));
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
            isWriteReviewPending={
              isCheckingEligibility || createReviewMutation.isPending
            }
            eligibilityReason={currentUser?._id ? eligibility?.reason ?? null : null}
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

      <Dialog
        open={isWriteDialogOpen}
        onOpenChange={(open) => {
          setIsWriteDialogOpen(open);
          if (!open) {
            clearReviewImages();
            reviewForm.reset({ rating: 5, comment: "" });
          }
        }}
      >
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
              <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
                <Stack spacing={1}>
                  <div dir="ltr" className="inline-flex">
                    <Rating
                      name="write-review-rating"
                      value={reviewForm.watch("rating")}
                      precision={0.5}
                      sx={{ direction: "ltr" }}
                      onChange={(_, value) =>
                        reviewForm.setValue("rating", value ?? 1)
                      }
                    />
                  </div>
                </Stack>
                <p className="mt-2 text-xs text-muted-foreground">
                  {reviewForm.watch("rating")} / 5
                </p>
              </div>
              {reviewForm.formState.errors.rating && (
                <p className="text-xs text-destructive">
                  {reviewForm.formState.errors.rating.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="write-review-comment">
                {t("reviews.commentLabel")}
              </Label>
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

            <div className="space-y-2">
              <Label htmlFor="write-review-images">
                {t("reviews.imagesLabel")}
              </Label>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="write-review-images"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                >
                  <Upload className="h-4 w-4" />
                  {t("reviews.uploadImages")}
                </label>
                {reviewImages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearReviewImages}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t("reviews.clearImages")}
                  </button>
                )}
              </div>
              <input
                id="write-review-images"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) =>
                  handleReviewImagesChange(event.target.files)
                }
              />
              {reviewImages.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {reviewImages.length} / 5
                </p>
              )}
              {reviewImages.length > 0 && (
                <div className="grid grid-cols-5 gap-2">
                  {reviewImagePreviews.map((preview, index) => (
                    <div
                      key={`review-preview-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-md border border-border/70 bg-muted"
                    >
                      <img
                        src={preview}
                        alt={`review-upload-${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeReviewImage(index)}
                        className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                        aria-label={t("reviews.removeImage")}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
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
