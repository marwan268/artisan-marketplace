import { Heart, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { Product } from "@/services/api/products";
import { cn } from "@/lib/utils";
import { useCurrencyFormatter } from "@/lib/currency";

interface ProductCardProps {
  product: Product;
  translatedName?: string;
  translatedDescription?: string;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

function ProductCard({
  product,
  translatedName,
  translatedDescription,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}: ProductCardProps) {
  const { t, i18n } = useTranslation();
  const { formatCurrency } = useCurrencyFormatter();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const productId = product._id ?? product.id ?? "";
  const averageRating = Number(product.ratingsAverage ?? 0).toFixed(1);
  const reviewsCount = product.ratingsQuantity ?? 0;
  const inStock = (product.quantity ?? 0) > 0;
  const productImages = (product.images ?? []).filter(
    (image): image is string => Boolean(image && image.trim()),
  );
  const imagesToRender = productImages.length > 0 ? productImages : [""];
  const artisanName = `${product.seller?.firstName ?? ""} ${product.seller?.lastName ?? ""}`.trim();
  const artisanInitials = `${product.seller?.firstName?.[0] ?? ""}${product.seller?.lastName?.[0] ?? ""}`.toUpperCase() || "A";

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border-border/70 bg-card/80 py-0 shadow-sm transition hover:shadow-lg">
      <div className="relative border-b border-border/60 bg-muted/40">
        <Carousel
          opts={{
            loop: imagesToRender.length > 1,
            align: "start",
            direction: isRtl ? "rtl" : "ltr",
          }}
          className="w-full"
        >
          <CarouselContent className="ml-0">
            {imagesToRender.map((image, idx) => (
              <CarouselItem key={`${productId || "product"}-img-${idx}`} className="pl-0">
                <div className="aspect-square w-full overflow-hidden">
                  {image ? (
                    <img
                      src={image}
                      alt={`${translatedName || product.name} image ${idx + 1}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                      {t("productsPage.noImage")}
                    </div>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {imagesToRender.length > 1 && (
            <>
              <CarouselPrevious className="left-3 border-border/60 bg-background/80 backdrop-blur" />
              <CarouselNext className="right-3 border-border/60 bg-background/80 backdrop-blur" />
            </>
          )}
        </Carousel>

        <button
          type="button"
          aria-label={
            isFavorite
              ? t("productsPage.removeFromFavorites")
              : t("productsPage.addToFavorites")
          }
          onClick={() => onToggleFavorite(productId)}
          className={cn(
            "absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-sm backdrop-blur transition hover:scale-105",
            isFavorite && "text-rose-500",
          )}
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>
        <span
          className={cn(
            "absolute left-2.5 top-2.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
            inStock
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
          )}
        >
          {inStock ? t("productsPage.inStock") : t("productsPage.outOfStock")}
        </span>

        {product.seller?._id && (
          <Link
            to={`/artisans/${product.seller._id}`}
            className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/95 px-2 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur"
          >
            <Avatar className="h-8 w-8 border border-border/70 bg-background/90 shadow-sm backdrop-blur">
              <AvatarImage src={product.seller.profileImage} alt={artisanName} />
              <AvatarFallback className="text-[11px]">{artisanInitials}</AvatarFallback>
            </Avatar>
            <span className="max-w-[140px] truncate">
              {artisanName || t("productsPage.artisan")}
            </span>
          </Link>
        )}
      </div>

      <CardContent className="flex-1 space-y-2 p-3">
        <div className="space-y-0.5">
          <Link
            to={`/products/${productId}`}
            className="line-clamp-1 text-[15px] font-semibold text-foreground transition hover:text-primary [font-family:var(--font-display)]"
          >
            {translatedName || product.name}
          </Link>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {translatedDescription || product.description}
          </p>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[11px] text-muted-foreground">{t("productsPage.price")}</p>
            <p className="text-lg font-bold leading-none text-foreground">
              {formatCurrency(product.price)}
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-[11px] text-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{averageRating}</span>
            <span className="text-muted-foreground">
              ({t("productsPage.reviewsCount", { count: reviewsCount })})
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className={cn("flex items-center gap-2 border-t border-border/60 p-3", isRtl && "flex-row-reverse")}>
        <Button
          type="button"
          className={cn("h-8 flex-1 text-xs", isRtl && "flex-row-reverse")}
          onClick={() => onAddToCart(product)}
          disabled={!inStock}
        >
          <ShoppingCart className="h-4 w-4" />
          {inStock ? t("productsPage.addToCart") : t("productsPage.outOfStock")}
        </Button>
        <Button asChild variant="outline" className="h-8 flex-1 border-border/70 text-xs">
          <Link to={`/products/${productId}`}>{t("productsPage.viewDetails")}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ProductCard;
