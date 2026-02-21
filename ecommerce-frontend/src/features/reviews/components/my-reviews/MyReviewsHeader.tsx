import type { TFunction } from "i18next";

interface MyReviewsHeaderProps {
  t: TFunction;
}

function MyReviewsHeader({ t }: MyReviewsHeaderProps) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
        {t("reviews.myReviewsTitle")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("reviews.myReviewsSubtitle")}
      </p>
    </div>
  );
}

export default MyReviewsHeader;
