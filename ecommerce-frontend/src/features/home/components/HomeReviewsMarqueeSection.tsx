import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { MessageSquareQuote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { cn } from "@/lib/utils";
import type { Product } from "@/services/api/products";
import { getProductReviews, type Review } from "@/services/api/reviews";

interface HomeReviewsMarqueeSectionProps {
  products: Product[];
  getProductText?: (value: string) => string;
}

type ReviewWithProduct = {
  review: Review;
  product?: Product;
};

const getReviewId = (review: Review) => review._id ?? review.id ?? "";

function HomeReviewsMarqueeSection({
  products,
  getProductText,
}: HomeReviewsMarqueeSectionProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const productIds = useMemo(
    () =>
      products
        .map((product) => product._id ?? product.id ?? "")
        .filter(Boolean)
        .slice(0, 6),
    [products],
  );

  const reviewQueries = useQueries({
    queries: productIds.map((productId) => ({
      queryKey: ["home", "reviews", productId],
      queryFn: () =>
        getProductReviews(productId, {
          page: 1,
          limit: 4,
          sort: "-createdAt",
        }),
      staleTime: 1000 * 60 * 5,
      retry: false,
    })),
  });

  const isLoading = reviewQueries.some((query) => query.isPending);
  const reviews = useMemo<ReviewWithProduct[]>(() => {
    const productById = new Map(
      products.map((product) => [product._id ?? product.id ?? "", product]),
    );
    const map = new Map<string, ReviewWithProduct>();

    reviewQueries.forEach((query, index) => {
      const productId = productIds[index];
      const product = productById.get(productId);
      const entries = query.data?.data?.reviews ?? [];

      entries.forEach((review) => {
        const reviewId = getReviewId(review);
        if (!reviewId || map.has(reviewId)) return;
        if (!review.comment || review.comment.trim().length < 3) return;
        map.set(reviewId, { review, product });
      });
    });

    return Array.from(map.values()).slice(0, 14);
  }, [productIds, products, reviewQueries]);

  const firstRow = reviews.slice(0, Math.ceil(reviews.length / 2));
  const secondRow = reviews.slice(Math.ceil(reviews.length / 2));
  const reviewComments = useMemo(
    () =>
      reviews
        .map(({ review }) => review.comment?.trim() ?? "")
        .filter((comment) => comment.length > 0),
    [reviews],
  );
  const { t: translateReviewComment } = useBatchTranslation(
    reviewComments,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
          {t("home.reviewsTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("home.reviewsSubtitle")}
        </p>
      </div>

      {isLoading && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-8 text-sm text-muted-foreground">
            {t("home.loadingReviews")}
          </CardContent>
        </Card>
      )}

      {!isLoading && reviews.length === 0 && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-8 text-sm text-muted-foreground">
            {t("home.noReviews")}
          </CardContent>
        </Card>
      )}

      {!isLoading && reviews.length > 0 && (
        <div
          dir="ltr"
          className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-3"
        >
          <Marquee pauseOnHover className="[--duration:32s]">
            {firstRow.map(({ review, product }) => {
              const user =
                typeof review.user === "object" && review.user
                  ? review.user
                  : null;
              const fullName = user
                ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
                : t("home.anonymous");
              const initials = user
                ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
                : "VB";
              const productName = product?.name
                ? getProductText
                  ? getProductText(product.name)
                  : product.name
                : t("productsPage.product", { defaultValue: "Product" });
              const reviewImage = review.images?.[0] ?? product?.images?.[0];

              return (
                <figure
                  key={getReviewId(review)}
                  dir={isRtl ? "rtl" : "ltr"}
                  className={cn(
                    "w-72 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/70 bg-background/80 p-4 shadow-sm transition hover:bg-accent/30",
                    isRtl ? "text-right" : "text-left",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8 border border-border/70">
                      <AvatarImage src={reviewImage} alt={fullName} />
                      <AvatarFallback className="text-[11px]">
                        {initials || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                      <figcaption className="truncate text-sm font-medium text-foreground">
                        {fullName}
                      </figcaption>
                      <p className="truncate text-xs text-muted-foreground">
                        {productName}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{Number(review.rating).toFixed(1)}</span>
                  </div>
                  <blockquote className="mt-2 line-clamp-3 text-sm text-foreground">
                    {review.comment
                      ? translateReviewComment(review.comment)
                      : review.comment}
                  </blockquote>
                </figure>
              );
            })}
          </Marquee>
          {secondRow.length > 0 && (
            <Marquee reverse pauseOnHover className="mt-3 [--duration:36s]">
              {secondRow.map(({ review, product }) => {
                const user =
                  typeof review.user === "object" && review.user
                    ? review.user
                    : null;
                const fullName = user
                  ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
                  : t("home.anonymous");
                const initials = user
                  ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
                  : "VB";
                const productName = product?.name
                  ? getProductText
                    ? getProductText(product.name)
                    : product.name
                  : t("productsPage.product", { defaultValue: "Product" });
                const reviewImage = review.images?.[0] ?? product?.images?.[0];

                return (
                  <figure
                    key={getReviewId(review)}
                    dir={isRtl ? "rtl" : "ltr"}
                    className={cn(
                      "w-72 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/70 bg-background/80 p-4 shadow-sm transition hover:bg-accent/30",
                      isRtl ? "text-right" : "text-left",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8 border border-border/70">
                        <AvatarImage src={reviewImage} alt={fullName} />
                        <AvatarFallback className="text-[11px]">
                          {initials || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <figcaption className="truncate text-sm font-medium text-foreground">
                          {fullName}
                        </figcaption>
                        <p className="truncate text-xs text-muted-foreground">
                          {productName}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{Number(review.rating).toFixed(1)}</span>
                    </div>
                    <blockquote className="mt-2 line-clamp-3 text-sm text-foreground">
                      {review.comment
                        ? translateReviewComment(review.comment)
                        : review.comment}
                    </blockquote>
                  </figure>
                );
              })}
            </Marquee>
          )}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-card to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-card to-transparent" />
          <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2 py-1 text-xs text-muted-foreground">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            {reviews.length}
          </span>
        </div>
      )}
    </section>
  );
}

export default HomeReviewsMarqueeSection;
