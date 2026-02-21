import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ProductCard from "@/features/products/components/ProductCard";
import { useFavoriteProducts } from "@/features/favorites/hooks/use-favorite-products";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

function ArtisanProducts() {
  const { t, i18n } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { artisanId = "" } = useParams();
  const { favoriteIds, toggleFavoriteById } = useFavoriteProducts();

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

  const handleToggleFavorite = async (productId: string) => {
    const result = await toggleFavoriteById(productId);
    if (result.status === "unauthenticated") {
      toast.info(t("errors.unauthorized"));
      return;
    }
    if (result.status === "added") {
      toast.success(t("productsPage.addToFavorites"));
      return;
    }
    if (result.status === "removed") {
      toast.success(t("productsPage.removeFromFavorites"));
    }
  };

  const handleAddToCart = (product: Product) => {
    if ((product.quantity ?? 0) <= 0) {
      toast.error(t("productsPage.outOfStockToast"));
      return;
    }
    addProduct(product, 1);
    toast.success(t("productsPage.addedToCartToast"));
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
        {products.map((product, index) => {
          const productId = product._id ?? product.id ?? `product-${index}`;
          return (
          <ProductCard
            key={productId}
            product={product}
            translatedName={translateDynamic(product.name)}
            translatedDescription={translateDynamic(product.description)}
            isFavorite={favoriteIds.includes(productId)}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
          />
          );
        })}
      </div>
    </main>
  );
}

export default ArtisanProducts;
