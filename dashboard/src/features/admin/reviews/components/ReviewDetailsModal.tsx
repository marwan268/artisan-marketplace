import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AdminReview } from "@/services/api/reviews";

interface ReviewDetailsModalProps {
  review: AdminReview | null;
  onClose: () => void;
}

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
};

function ReviewDetailsModal({ review, onClose }: ReviewDetailsModalProps) {
  if (!review) return null;

  const reviewerLabel =
    `${review.user?.firstName ?? ""} ${review.user?.lastName ?? ""}`.trim() ||
    review.user?.email ||
    "Unknown user";
  const artisanLabel =
    `${review.artisan?.firstName ?? ""} ${review.artisan?.lastName ?? ""}`.trim() ||
    review.artisan?.email ||
    "Unknown artisan";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-2xl rounded-xl border bg-background p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Review details</h3>
            <p className="text-sm text-muted-foreground">{review.product?.name ?? "Unknown product"}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
            <Star className="size-3 fill-current" />
            {review.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <p>
            Reviewer: <span className="text-foreground">{reviewerLabel}</span>
          </p>
          <p>
            Artisan: <span className="text-foreground">{artisanLabel}</span>
          </p>
          <p>
            Email: <span className="text-foreground">{review.user?.email ?? "-"}</span>
          </p>
          <p>
            Created: <span className="text-foreground">{formatDate(review.createdAt)}</span>
          </p>
          <p>
            Likes: <span className="text-foreground">{review.likesCount ?? 0}</span>
          </p>
          <p>
            Replies: <span className="text-foreground">{review.repliesCount ?? 0}</span>
          </p>
        </div>

        <div className="mt-4 rounded-lg border bg-muted/20 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Comment</p>
          <p className="mt-2 text-sm text-foreground">{review.comment?.trim() || "No comment provided."}</p>
        </div>

        {review.images && review.images.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Images</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {review.images.map((imageUrl) => (
                <a
                  key={imageUrl}
                  href={imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="overflow-hidden rounded-md border bg-muted"
                >
                  <img src={imageUrl} alt="" className="h-28 w-full object-cover" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ReviewDetailsModal;
