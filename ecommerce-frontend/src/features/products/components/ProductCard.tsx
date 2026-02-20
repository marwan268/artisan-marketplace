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
  const { t } = useTranslation();
  const productId = product._id ?? product.id ?? "";
  const averageRating = Number(product.ratingsAverage ?? 0).toFixed(1);
  const reviewsCount = product.ratingsQuantity ?? 0;
  const artisanName = `${product.seller?.firstName ?? ""} ${product.seller?.lastName ?? ""}`.trim();
  const artisanInitials = `${product.seller?.firstName?.[0] ?? ""}${product.seller?.lastName?.[0] ?? ""}`.toUpperCase() || "A";

  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl border-border/70 bg-card/80 py-0 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className="relative border-b border-border/60 bg-muted/40">
        <Carousel opts={{ loop: product.images.length > 1, align: "start" }} className="w-full">
          <CarouselContent className="ml-0">
            {(product.images.length > 0 ? product.images : [""]).map((image, idx) => (
              <CarouselItem key={`${productId || "product"}-img-${idx}`} className="pl-0">
                <div className="aspect-square w-full overflow-hidden">
                  {image ? (
                    <img
                      src={image}
                      alt={`${translatedName || product.name} image ${idx + 1}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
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
          {product.images.length > 1 && (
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

        {product.seller?._id && (
          <Link
            to={`/artisans/${product.seller._id}`}
            className="group/artisan absolute bottom-3 left-3 inline-flex items-center"
          >
            <Avatar className="h-9 w-9 border border-border/70 bg-background/90 shadow-sm backdrop-blur">
              <AvatarImage src={product.seller.profileImage} alt={artisanName} />
              <AvatarFallback className="text-[11px]">{artisanInitials}</AvatarFallback>
            </Avatar>
            <span className="pointer-events-none ml-2 inline-flex max-w-0 -translate-x-2 items-center overflow-hidden rounded-full border border-border/70 bg-background/95 px-0 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm backdrop-blur transition-all duration-300 group-hover/artisan:max-w-[180px] group-hover/artisan:translate-x-0 group-hover/artisan:px-3 group-hover/artisan:opacity-100">
              <span className="truncate">{artisanName || t("productsPage.artisan")}</span>
            </span>
          </Link>
        )}
      </div>

      <CardContent className="space-y-3 p-4">
        <div className="space-y-1">
          <Link
            to={`/products/${productId}`}
            className="line-clamp-1 text-base font-semibold text-foreground transition hover:text-primary [font-family:var(--font-display)]"
          >
            {translatedName || product.name}
          </Link>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {translatedDescription || product.description}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-foreground">${product.price}</p>
          <div className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs text-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{averageRating}</span>
            <span className="text-muted-foreground">({reviewsCount})</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex items-center gap-2 border-t border-border/60 p-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1 border-border/70"
          onClick={() => onAddToCart(product)}
          disabled={product.quantity <= 0}
        >
          <ShoppingCart className="h-4 w-4" />
          {t("productsPage.addToCart")}
        </Button>
        <Button asChild className="flex-1">
          <Link to={`/products/${productId}`}>{t("productsPage.viewDetails")}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ProductCard;
