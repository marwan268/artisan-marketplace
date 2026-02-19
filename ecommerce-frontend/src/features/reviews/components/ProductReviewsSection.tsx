import { useMemo, useState } from "react";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useGetProductReviews } from "@/features/reviews/api/use-get-product-reviews";
import ReviewsListPanel, {
  type SortOption,
} from "@/features/reviews/components/ReviewsListPanel";
import ReviewsSummaryPanel from "@/features/reviews/components/ReviewsSummaryPanel";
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
  const [tab, setTab] = useState<ReviewsTab>("reviews");
  const [sortBy, setSortBy] = useState<SortOption>("-createdAt");
  const [page, setPage] = useState(1);
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;
  const canReply = Boolean(currentUser?._id && sellerId && currentUser._id === sellerId);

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
            Rating & Reviews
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
            Description
          </button>
        </div>
      </div>

      {tab === "description" && (
        <div className="py-6 text-sm leading-7 text-muted-foreground">{description}</div>
      )}

      {tab === "reviews" && (
        <>
          <ReviewsSummaryPanel
            averageRating={averageRating}
            totalReviews={totalReviews}
            distribution={distribution}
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
    </section>
  );
}

export default ProductReviewsSection;
