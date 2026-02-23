import { ArrowRight } from "lucide-react";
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
  showAll: boolean;
  onToggleShowAll: () => void;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  getProductText?: (value: string) => string;
}

function HomeFeaturedProductsSection({
  products,
  isPending,
  showAll,
  onToggleShowAll,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  getProductText,
}: HomeFeaturedProductsSectionProps) {
  const { t } = useTranslation();
  const featuredProducts = products.slice(0, 8);
  const visibleFeaturedProducts = showAll
    ? featuredProducts
    : featuredProducts.slice(0, 4);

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
        <Button asChild variant="link" className="px-0 text-sm">
          <Link to="/products">
            {t("home.browseCatalog")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={`home-featured-skeleton-${index}`} />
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleFeaturedProducts.map((product, index) => {
            const productId = product._id ?? product.id ?? `product-${index}`;
            return (
              <ProductCard
                key={productId}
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
            );
          })}
        </div>
      )}

      {!isPending && featuredProducts.length > 4 && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={onToggleShowAll}
          >
            {showAll ? t("home.showLess") : t("home.showMore")}
          </Button>
        </div>
      )}
    </section>
  );
}

export default HomeFeaturedProductsSection;
