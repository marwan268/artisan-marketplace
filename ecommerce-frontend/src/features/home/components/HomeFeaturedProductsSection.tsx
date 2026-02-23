import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ProductCard from "@/features/products/components/ProductCard";
import ProductCardSkeleton from "@/features/products/components/ProductCardSkeleton";
import type { Product } from "@/services/api/products";

interface HomeFeaturedProductsSectionProps {
  products: Product[];
  isPending: boolean;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  getProductText?: (value: string) => string;
}

function HomeFeaturedProductsSection({
  products,
  isPending,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  getProductText,
}: HomeFeaturedProductsSectionProps) {
  const { t, i18n } = useTranslation();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const featuredProducts = products.slice(0, 8);

  const scrollByCards = (direction: "prev" | "next") => {
    const container = scrollerRef.current;
    if (!container) return;

    const amount = Math.max(container.clientWidth * 0.85, 320);
    const logicalDirection =
      direction === "next" ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;

    container.scrollBy({
      left: logicalDirection * amount,
      behavior: "smooth",
    });
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("home.featuredArrivals")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("home.featuredArrivalsDesc")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scrollByCards("prev")}
            aria-label={t("productsPage.prev")}
          >
            {isRtl ? (
              <ArrowRight className="h-4 w-4" />
            ) : (
              <ArrowLeft className="h-4 w-4" />
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scrollByCards("next")}
            aria-label={t("productsPage.next")}
          >
            {isRtl ? (
              <ArrowLeft className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </Button>
          <Button asChild variant="link" className="px-0 text-sm">
            <Link to="/products">
              {t("home.browseCatalog")}
              {isRtl ? (
                <ArrowLeft className="h-4 w-4" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
            </Link>
          </Button>
        </div>
      </div>

      {isPending && (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={`home-featured-skeleton-${index}`} className="w-[280px] shrink-0 sm:w-[300px]">
              <ProductCardSkeleton />
            </div>
          ))}
        </div>
      )}

      {!isPending && featuredProducts.length === 0 && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-8 text-sm text-muted-foreground">
            {t("home.noFeaturedProducts")}
          </CardContent>
        </Card>
      )}

      {!isPending && featuredProducts.length > 0 && (
        <div
          ref={scrollerRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1"
        >
          {featuredProducts.map((product, index) => {
            const productId = product._id ?? product.id ?? `product-${index}`;
            return (
              <div key={productId} className="w-[280px] shrink-0 snap-start sm:w-[300px]">
                <ProductCard
                  product={product}
                  translatedName={
                    getProductText ? getProductText(product.name) : product.name
                  }
                  translatedDescription={
                    getProductText
                      ? getProductText(product.description)
                      : product.description
                  }
                  isFavorite={favoriteIds.includes(productId)}
                  onToggleFavorite={onToggleFavorite}
                  onAddToCart={onAddToCart}
                />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HomeFeaturedProductsSection;
