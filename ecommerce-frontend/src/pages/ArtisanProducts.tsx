import { type FormEvent, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useFavoriteProducts } from "@/features/favorites/hooks/use-favorite-products";
import { useGetProducts } from "@/features/products/api/use-get-products";
import ProductCard from "@/features/products/components/ProductCard";
import ProductsFilters from "@/features/products/components/ProductsFilters";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

function ArtisanProducts() {
  const { t, i18n } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { artisanId = "" } = useParams();
  const { favoriteIds, toggleFavoriteById } = useFavoriteProducts();
  const { data: categoriesResponse } = useGetCategories();

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedSort, setSelectedSort] = useState("-createdAt");
  const [selectedMinRating, setSelectedMinRating] = useState("all");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const categories = categoriesResponse?.data?.categories ?? [];

  const { data: productsResponse, isPending } = useGetProducts({
    seller: artisanId,
    page: 1,
    limit: 40,
    sort: selectedSort,
    ...(appliedSearch ? { search: appliedSearch } : {}),
    ...(selectedMinRating !== "all" ? { minRating: Number(selectedMinRating) } : {}),
    ...(selectedCategories.length > 0
      ? { categories: selectedCategories.join(",") }
      : {}),
  });

  const products = productsResponse?.data?.products ?? [];
  const dynamicTexts = [
    ...products.flatMap((product) => [product.name ?? "", product.description ?? ""]),
    ...categories.map((category) => category.name ?? ""),
  ];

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

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchInput.trim();

    if (!trimmed) {
      setSearchError(null);
      setAppliedSearch("");
      return;
    }

    if (trimmed.length < 3) {
      setSearchError(t("productsPage.searchMinChars"));
      return;
    }

    setSearchError(null);
    setAppliedSearch(trimmed);
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    setSelectedCategories((prev) =>
      checked
        ? [...prev.filter((id) => id !== categoryId), categoryId]
        : prev.filter((id) => id !== categoryId),
    );
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
        {t("artisan.backToProducts")}
      </Link>

      <div className="mb-6 mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/60 p-4">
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

      <ProductsFilters
        productsCount={productsResponse?.total ?? products.length}
        searchInput={searchInput}
        searchError={searchError}
        selectedSort={selectedSort}
        selectedMinRating={selectedMinRating}
        selectedCategories={selectedCategories}
        categories={categories}
        getCategoryLabel={translateDynamic}
        isCategoriesOpen={isCategoriesOpen}
        onSearchInputChange={(value) => {
          setSearchInput(value);
          if (searchError) setSearchError(null);
        }}
        onSearchSubmit={handleSearchSubmit}
        onSortChange={setSelectedSort}
        onMinRatingChange={setSelectedMinRating}
        onReset={() => {
          setSearchInput("");
          setAppliedSearch("");
          setSearchError(null);
          setSelectedSort("-createdAt");
          setSelectedMinRating("all");
          setSelectedCategories([]);
        }}
        onToggleCategoriesOpen={() => setIsCategoriesOpen((prev) => !prev)}
        onCategoryChange={handleCategoryChange}
      />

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
