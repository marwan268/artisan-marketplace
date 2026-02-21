import type { TFunction } from "i18next";
import type { UseFormReturn } from "react-hook-form";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";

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
import ReviewImagesPicker from "@/features/reviews/components/my-reviews/ReviewImagesPicker";

interface ReviewFormValues {
  rating: number;
  comment: string;
}

interface EditReviewDialogProps {
  t: TFunction;
  isRtl: boolean;
  isOpen: boolean;
  isPending: boolean;
  form: UseFormReturn<ReviewFormValues>;
  existingImages: string[];
  newImagePreviews: string[];
  newImagesCount: number;
  onClose: () => void;
  onSubmit: (values: ReviewFormValues) => Promise<void>;
  onFilesChange: (files: FileList | null) => void;
  onRemoveExisting: (url: string) => void;
  onRemoveNew: (index: number) => void;
}

function EditReviewDialog({
  t,
  isRtl,
  isOpen,
  isPending,
  form,
  existingImages,
  newImagePreviews,
  newImagesCount,
  onClose,
  onSubmit,
  onFilesChange,
  onRemoveExisting,
  onRemoveNew,
}: EditReviewDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        dir={isRtl ? "rtl" : "ltr"}
        className={`sm:max-w-md ${isRtl ? "text-right" : "text-left"}`}
      >
        <DialogHeader className={isRtl ? "text-right sm:text-right" : ""}>
          <DialogTitle>{t("reviews.editReview")}</DialogTitle>
          <DialogDescription>{t("reviews.shareThoughts")}</DialogDescription>
        </DialogHeader>

        <form
          id="edit-review-form"
          className="space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="space-y-2">
            <Label>{t("reviews.ratingLabel")}</Label>
            <Stack spacing={1}>
              <div dir="ltr" className="inline-flex">
                <Rating
                  name="edit-review-rating"
                  value={form.watch("rating")}
                  precision={0.5}
                  sx={{ direction: "ltr" }}
                  onChange={(_, value) => form.setValue("rating", value ?? 1)}
                />
              </div>
              <p className="text-xs text-muted-foreground">{form.watch("rating")} / 5</p>
            </Stack>
            {form.formState.errors.rating && (
              <p className="text-xs text-destructive">
                {form.formState.errors.rating.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-review-comment">{t("reviews.commentLabel")}</Label>
            <Textarea
              id="edit-review-comment"
              rows={5}
              placeholder={t("reviews.commentPlaceholder")}
              {...form.register("comment")}
            />
            {form.formState.errors.comment && (
              <p className="text-xs text-destructive">
                {form.formState.errors.comment.message}
              </p>
            )}
          </div>

          <ReviewImagesPicker
            t={t}
            isRtl={isRtl}
            existingImages={existingImages}
            newImagePreviews={newImagePreviews}
            newImagesCount={newImagesCount}
            onFilesChange={onFilesChange}
            onRemoveExisting={onRemoveExisting}
            onRemoveNew={onRemoveNew}
          />
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("settings.cancel")}
          </Button>
          <Button type="submit" form="edit-review-form" disabled={isPending}>
            {isPending ? t("auth.sending") : t("reviews.saveReview")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default EditReviewDialog;
