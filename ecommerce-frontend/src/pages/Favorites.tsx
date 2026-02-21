import { PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetMyFavorites } from "@/features/favorites/api/use-get-my-favorites";
import { useToggleMyFavorite } from "@/features/favorites/api/use-toggle-my-favorite";
import ProductCard from "@/features/products/components/ProductCard";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

function Favorites() {
  const { t } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { data, isPending } = useGetMyFavorites(true);
  const toggleFavoriteMutation = useToggleMyFavorite();
  const favorites = data?.data?.favorites ?? [];

  const handleRemove = async (productId: string) => {
    try {
      const response = await toggleFavoriteMutation.mutateAsync(productId);
      if (!response.data.isFavorite) {
        toast.success(t("productsPage.removeFromFavorites"));
      }
    } catch {
      toast.error(t("errors.generic"));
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
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          {t("nav.favoritesProducts")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("productsPage.subtitle")}
        </p>
      </div>

      {isPending && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {t("productsPage.loading")}
          </CardContent>
        </Card>
      )}

      {!isPending && favorites.length === 0 && (
        <Card className="mx-auto max-w-xl rounded-2xl border-border/70">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="rounded-full bg-muted p-3">
              <PackageSearch className="h-7 w-7 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">
                {t("productsPage.noProductsTitle")}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t("productsPage.noProductsDescription")}
              </p>
            </div>
            <Button asChild>
              <Link to="/products">{t("productsPage.title")}</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!isPending && favorites.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((product, index) => {
            const productId = product._id ?? product.id ?? `favorite-${index}`;
            return (
              <ProductCard
                key={productId}
                product={product}
                isFavorite
                onToggleFavorite={handleRemove}
                onAddToCart={handleAddToCart}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Favorites;
