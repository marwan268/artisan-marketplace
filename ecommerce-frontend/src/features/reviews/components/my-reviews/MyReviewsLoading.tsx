import type { TFunction } from "i18next";

import { Spinner } from "@/components/ui/spinner";

interface MyReviewsLoadingProps {
  t: TFunction;
  isRtl: boolean;
}

function MyReviewsLoading({ t, isRtl }: MyReviewsLoadingProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-full border border-border/70 bg-card px-5 py-3 shadow-sm ${isRtl ? "flex-row-reverse" : ""}`}
    >
      <Spinner className="size-5 text-primary" />
      <span className="text-sm font-medium text-foreground">
        {t("reviews.loadingReviews")}
      </span>
    </div>
  );
}

export default MyReviewsLoading;
