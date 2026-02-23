import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { renderStars } from "@/features/reviews/components/review-ui.utils";

interface RatingDistributionItem {
  rating: number;
  count: number;
  percentage: number;
}

interface ReviewsSummaryPanelProps {
  averageRating: string;
  totalReviews: number;
  distribution: RatingDistributionItem[];
  onWriteReview: () => void;
  isWriteReviewPending?: boolean;
  eligibilityReason?: "already_reviewed" | "not_purchased" | "not_delivered" | null;
}

function ReviewsSummaryPanel({
  averageRating,
  totalReviews,
  distribution,
  onWriteReview,
  isWriteReviewPending = false,
  eligibilityReason = null,
}: ReviewsSummaryPanelProps) {
  const { t } = useTranslation();

  const helperText =
    eligibilityReason === "already_reviewed"
      ? t("reviews.alreadyReviewed")
      : eligibilityReason === "not_delivered"
        ? t("reviews.reviewAfterDelivery")
        : eligibilityReason === "not_purchased"
          ? t("reviews.reviewAfterPurchase")
          : null;
  return (
    <div className="grid gap-8 border-b border-border py-6 lg:grid-cols-[240px_1fr_280px]">
      <div>
        <p className="text-5xl font-bold text-foreground">{averageRating}</p>
        <p className="text-lg text-muted-foreground">{t("reviews.outOfFive")}</p>
        <div className="mt-2 flex items-center gap-1">
          {renderStars(Number(averageRating), "h-5 w-5")}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("reviews.reviewsCount", { count: totalReviews })}
        </p>
      </div>

      <div className="space-y-2">
        {distribution.map((item) => (
          <div key={item.rating} className="grid grid-cols-[50px_1fr_40px] items-center gap-3">
            <span className="text-sm text-foreground">
              {t("reviews.starLabel", { rating: item.rating })}
            </span>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">{item.count}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-center">
        <h3 className="text-3xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]">
          {t("reviews.reviewThisProduct")}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("reviews.shareThoughts")}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4 rounded-full"
          onClick={onWriteReview}
          disabled={isWriteReviewPending}
        >
          {t("reviews.writeReview")}
        </Button>
        {helperText && (
          <p className="mt-2 text-xs text-muted-foreground">{helperText}</p>
        )}
      </div>
    </div>
  );
}

export default ReviewsSummaryPanel;
