import type { TFunction } from "i18next";
import { Upload, X } from "lucide-react";

import { Label } from "@/components/ui/label";

interface ReviewImagesPickerProps {
  t: TFunction;
  isRtl: boolean;
  existingImages: string[];
  newImagePreviews: string[];
  newImagesCount: number;
  onFilesChange: (files: FileList | null) => void;
  onRemoveExisting: (url: string) => void;
  onRemoveNew: (index: number) => void;
}

function ReviewImagesPicker({
  t,
  isRtl,
  existingImages,
  newImagePreviews,
  newImagesCount,
  onFilesChange,
  onRemoveExisting,
  onRemoveNew,
}: ReviewImagesPickerProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="edit-review-images">{t("reviews.imagesLabel")}</Label>
      <div className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-end" : ""}`}>
        <label
          htmlFor="edit-review-images"
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground transition hover:bg-muted"
        >
          <Upload className="h-4 w-4" />
          {t("reviews.uploadImages")}
        </label>
        {(existingImages.length > 0 || newImagesCount > 0) && (
          <span className="text-xs text-muted-foreground">
            {existingImages.length + newImagesCount} / 5
          </span>
        )}
      </div>

      <input
        id="edit-review-images"
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => onFilesChange(event.target.files)}
      />

      {existingImages.length > 0 && (
        <div className="grid grid-cols-5 gap-2">
          {existingImages.map((imageUrl, index) => (
            <div
              key={`existing-review-image-${index}`}
              className="group relative aspect-square overflow-hidden rounded-md border border-border/70 bg-muted"
            >
              <img
                src={imageUrl}
                alt={`existing-review-image-${index + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveExisting(imageUrl)}
                className={`absolute top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 ${isRtl ? "left-1" : "right-1"}`}
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {newImagePreviews.length > 0 && (
        <div className="grid grid-cols-5 gap-2">
          {newImagePreviews.map((preview, index) => (
            <div
              key={`new-review-image-${index}`}
              className="group relative aspect-square overflow-hidden rounded-md border border-border/70 bg-muted"
            >
              <img
                src={preview}
                alt={`new-review-image-${index + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveNew(index)}
                className={`absolute top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 ${isRtl ? "left-1" : "right-1"}`}
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewImagesPicker;
