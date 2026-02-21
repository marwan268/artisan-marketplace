import type { TFunction } from "i18next";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import type { Review } from "@/services/api/reviews";

interface MyReviewCardProps {
  review: Review;
  reviewId: string;
  productName: string;
  productImage: string;
  productId?: string;
  isRtl: boolean;
  lang: string;
  t: TFunction;
  onEdit: (review: Review) => void;
  onDelete: (reviewId: string) => void;
  isDeletePending: boolean;
}

function MyReviewCard({
  review,
  reviewId,
  productName,
  productImage,
  productId,
  isRtl,
  lang,
  t,
  onEdit,
  onDelete,
  isDeletePending,
}: MyReviewCardProps) {
  return (
    <Card
      dir={isRtl ? "rtl" : "ltr"}
      className={`rounded-2xl border-border/70 ${isRtl ? "text-right" : "text-left"}`}
    >
      <CardContent className="p-5 sm:p-6">
        <div className="space-y-4">
          <div
            className={`flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${isRtl ? "sm:flex-row-reverse" : ""}`}
          >
            <div className={`flex items-start gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted">
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName || "Product"}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className={`min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                <CardTitle className="line-clamp-1 text-base">
                  {productId ? (
                    <Link to={`/products/${productId}`} className="hover:text-primary">
                      <span dir="auto">{productName}</span>
                    </Link>
                  ) : (
                    <span dir="auto">{productName}</span>
                  )}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {new Date(review.createdAt || "").toLocaleDateString(lang)}
                </p>
              </div>
            </div>

            <Stack
              spacing={0.5}
              alignItems={isRtl ? "flex-start" : "flex-end"}
              className={`${isRtl ? "text-right" : "text-left"} shrink-0`}
            >
              <Rating dir="ltr" value={Number(review.rating)} precision={0.5} readOnly />
              <p className="text-xs text-muted-foreground" dir="ltr">
                {Number(review.rating).toFixed(1)} / 5
              </p>
            </Stack>
          </div>

          <div
            className={`rounded-xl border border-border/70 bg-background/60 p-4 ${isRtl ? "text-right" : "text-left"}`}
          >
            <p className="text-sm leading-7 text-muted-foreground" dir="auto">
              {review.comment || t("reviews.noComment")}
            </p>
          </div>

          <div
            className={`flex flex-wrap gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Button type="button" variant="outline" onClick={() => onEdit(review)}>
              {t("reviews.editReview")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeletePending}
              onClick={() => onDelete(reviewId)}
            >
              {t("reviews.deleteReview")}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default MyReviewCard;
