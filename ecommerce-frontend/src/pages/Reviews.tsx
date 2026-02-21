/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

import EditReviewDialog from "@/features/reviews/components/my-reviews/EditReviewDialog";
import MyReviewCard from "@/features/reviews/components/my-reviews/MyReviewCard";
import MyReviewsEmptyState from "@/features/reviews/components/my-reviews/MyReviewsEmptyState";
import MyReviewsHeader from "@/features/reviews/components/my-reviews/MyReviewsHeader";
import MyReviewsLoading from "@/features/reviews/components/my-reviews/MyReviewsLoading";
import { useDeleteReview } from "@/features/reviews/api/use-delete-review";
import { useGetMyReviews } from "@/features/reviews/api/use-get-my-reviews";
import { useUpdateReview } from "@/features/reviews/api/use-update-review";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Review } from "@/services/api/reviews";

function Reviews() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language || "en";
  const isRtl = lang === "ar";

  const { data, isPending } = useGetMyReviews();
  const updateReviewMutation = useUpdateReview();
  const deleteReviewMutation = useDeleteReview();

  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);

  const reviewFormSchema = useMemo(
    () =>
      z.object({
        rating: z
          .number()
          .min(1)
          .max(5)
          .refine(
            (value) => Number.isInteger(value * 2),
            t("reviews.ratingStep"),
          ),
        comment: z
          .string()
          .trim()
          .min(3, t("reviews.commentMin"))
          .max(1000, t("reviews.commentMax")),
      }),
    [t],
  );

  type ReviewFormValues = z.infer<typeof reviewFormSchema>;

  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const reviews = data?.data?.reviews ?? [];
  const productNames = useMemo(
    () =>
      reviews
        .map((review) => {
          const product =
            typeof review.product === "string" ? undefined : review.product;
          return (product?.name ?? "").trim();
        })
        .filter(Boolean),
    [reviews],
  );
  const { t: translateDynamic } = useBatchTranslation(productNames, lang);

  const openEditDialog = (review: Review) => {
    setEditingReview(review);
    setExistingImages(review.images ?? []);
    setNewImages([]);
    reviewForm.reset({
      rating: Number(review.rating ?? 5),
      comment: review.comment ?? "",
    });
  };

  const closeEditDialog = () => {
    setEditingReview(null);
    setExistingImages([]);
    setNewImages([]);
    reviewForm.reset({ rating: 5, comment: "" });
  };

  const newImagePreviews = useMemo(
    () => newImages.map((file) => URL.createObjectURL(file)),
    [newImages],
  );

  useEffect(() => {
    return () => {
      newImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newImagePreviews]);

  const handleNewImagesChange = (files: FileList | null) => {
    if (!files) return;
    const remainingSlots = Math.max(0, 5 - existingImages.length);
    const picked = Array.from(files).slice(0, remainingSlots);
    setNewImages(picked);
  };

  const removeExistingImage = (url: string) => {
    setExistingImages((prev) => prev.filter((image) => image !== url));
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmitEdit = async (values: ReviewFormValues) => {
    const reviewId = editingReview?._id ?? editingReview?.id;
    if (!reviewId) return;

    try {
      await updateReviewMutation.mutateAsync({
        id: reviewId,
        payload: {
          rating: values.rating,
          comment: values.comment,
          existingImages,
          newImages,
        },
      });
      toast.success(t("reviews.reviewUpdated"));
      closeEditDialog();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t("errors.generic"));
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await deleteReviewMutation.mutateAsync({ id: reviewId });
      toast.success(t("reviews.reviewDeleted"));
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t("errors.generic"));
    }
  };

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className={`mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-10 ${isRtl ? "text-right" : "text-left"}`}
    >
      <MyReviewsHeader t={t} />

      {isPending && <MyReviewsLoading t={t} isRtl={isRtl} />}

      {!isPending && reviews.length === 0 && <MyReviewsEmptyState t={t} />}

      {!isPending && reviews.length > 0 && (
        <div className="grid gap-4">
          {reviews.map((review, index) => {
            const reviewId = review._id ?? review.id ?? `review-${index}`;
            const product =
              typeof review.product === "string" ? undefined : review.product;
            const productId = product?._id ?? product?.id;
            const productImage = product?.images?.[0] ?? "";
            const productName = product?.name
              ? translateDynamic(product.name)
              : t("productsPage.viewDetails");

            return (
              <MyReviewCard
                key={reviewId}
                review={review}
                reviewId={reviewId}
                productName={productName}
                productImage={productImage}
                productId={productId}
                isRtl={isRtl}
                lang={lang}
                t={t}
                onEdit={openEditDialog}
                onDelete={handleDelete}
                isDeletePending={deleteReviewMutation.isPending}
              />
            );
          })}
        </div>
      )}

      <EditReviewDialog
        t={t}
        isRtl={isRtl}
        isOpen={Boolean(editingReview)}
        isPending={updateReviewMutation.isPending}
        form={reviewForm}
        existingImages={existingImages}
        newImagePreviews={newImagePreviews}
        newImagesCount={newImages.length}
        onClose={closeEditDialog}
        onSubmit={onSubmitEdit}
        onFilesChange={handleNewImagesChange}
        onRemoveExisting={removeExistingImage}
        onRemoveNew={removeNewImage}
      />
    </main>
  );
}

export default Reviews;
