import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ProductCard from "@/features/products/components/ProductCard";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

const FAVORITES_KEY = "favorite_product_ids";

function ArtisanProducts() {
  const { t, i18n } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { artisanId = "" } = useParams();
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  });

  const { data: productsResponse, isPending } = useGetProducts({
    seller: artisanId,
    page: 1,
    limit: 40,
    sort: "-createdAt",
  });

  const products = productsResponse?.data?.products ?? [];
  const dynamicTexts = products.flatMap((product) => [
    product.name ?? "",
    product.description ?? "",
  ]);
  const { t: translateDynamic } = useBatchTranslation(
    dynamicTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );
  const artisan = useMemo(() => products[0]?.seller, [products]);
  const artisanName = `${artisan?.firstName ?? ""} ${artisan?.lastName ?? ""}`.trim();
  const initials =
    `${artisan?.firstName?.[0] ?? ""}${artisan?.lastName?.[0] ?? ""}`.toUpperCase() ||
    "A";

  const handleToggleFavorite = (productId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      toast.success(
        prev.includes(productId)
          ? "Removed from favorites"
          : "Added to favorites",
      );
      return next;
    });
  };

  const handleAddToCart = (product: Product) => {
    if ((product.quantity ?? 0) <= 0) {
      toast.error("This product is out of stock");
      return;
    }
    addProduct(product, 1);
    toast.success("Product added to cart");
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
        {t("artisan.backToProducts")}
      </Link>

      <div className="mt-4 mb-6 flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/60 p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={artisan?.profileImage} alt={artisanName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
              {artisanName || t("artisan.artisan")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("artisan.productsFromArtisan", { count: products.length })}
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link to="/products">{t("artisan.exploreAllProducts")}</Link>
        </Button>
      </div>

      {isPending && (
        <p className="text-sm text-muted-foreground">{t("artisan.loadingProducts")}</p>
      )}

      {!isPending && products.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("artisan.noProducts")}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            translatedName={translateDynamic(product.name)}
            translatedDescription={translateDynamic(product.description)}
            isFavorite={favoriteIds.includes(product._id)}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>
    </main>
  );
}

export default ArtisanProducts;
