import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { useGetCategories } from "@/features/categories/api/use-get-categories";
import ProductCardSkeleton from "@/features/products/components/ProductCardSkeleton";
import ProductsEmptyState from "@/features/products/components/ProductsEmptyState";
import ProductsFilters from "@/features/products/components/ProductsFilters";
import ProductsGrid from "@/features/products/components/ProductsGrid";
import ProductsPageHeader from "@/features/products/components/ProductsPageHeader";
import ProductsPagination from "@/features/products/components/ProductsPagination";
import useProductsFilters from "@/features/products/hooks/use-products-filters";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { useFavoriteProducts } from "@/features/favorites/hooks/use-favorite-products";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";
import {
  ITEMS_PER_PAGE,
  getPageWindow,
} from "@/features/products/utils/products-filters";

function Products() {
  const { i18n, t } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { favoriteIds, toggleFavoriteById } = useFavoriteProducts();
  const {
    searchParams,
    setSearchParams,
    currentPage,
    selectedCategories,
    selectedSort,
    selectedMinRating,
    appliedSearch,
    searchInput,
    searchError,
    isCategoriesOpen,
    onSearchInputChange,
    onSearchSubmit,
    onCategoryChange,
    onSortChange,
    onMinRatingChange,
    onPageChange,
    onToggleCategoriesOpen,
    resetFilters,
  } = useProductsFilters();

  const { data: categoriesResponse } = useGetCategories();
  const categories = categoriesResponse?.data?.categories ?? [];

  const { data: productsResponse, isPending } = useGetProducts({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    sort: selectedSort,
    ...(appliedSearch ? { search: appliedSearch } : {}),
    ...(selectedMinRating !== "all"
      ? { minRating: Number(selectedMinRating) }
      : {}),
    ...(selectedCategories.length > 0
      ? { categories: selectedCategories.join(",") }
      : {}),
  });

  const products = productsResponse?.data?.products ?? [];
  const translationTexts = useMemo(() => {
    const texts: string[] = [];
    products.forEach((product) => {
      if (product.name) texts.push(product.name);
      if (product.description) texts.push(product.description);
    });
    categories.forEach((category) => {
      if (category.name) texts.push(category.name);
    });
    return texts;
  }, [products, categories]);

  const { t: translateDynamic } = useBatchTranslation(
    translationTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const totalPages = Math.max(1, productsResponse?.pages ?? currentPage);
  const visiblePages = useMemo(
    () => getPageWindow(currentPage, totalPages),
    [currentPage, totalPages],
  );

  useEffect(() => {
    if (!isPending && productsResponse?.pages && currentPage > totalPages) {
      const next = new URLSearchParams(searchParams);
      next.set("page", String(totalPages));
      setSearchParams(next);
    }
  }, [
    currentPage,
    isPending,
    productsResponse?.pages,
    searchParams,
    setSearchParams,
    totalPages,
  ]);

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
      <ProductsPageHeader />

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
        onSearchInputChange={onSearchInputChange}
        onSearchSubmit={onSearchSubmit}
        onSortChange={onSortChange}
        onMinRatingChange={onMinRatingChange}
        onReset={resetFilters}
        onToggleCategoriesOpen={onToggleCategoriesOpen}
        onCategoryChange={onCategoryChange}
      />

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={`product-skeleton-${index}`} />
          ))}
        </div>
      )}

      {!isPending && products.length === 0 && (
        <ProductsEmptyState onClearFilters={resetFilters} />
      )}

      <ProductsGrid
        products={products}
        favoriteIds={favoriteIds}
        translateDynamic={translateDynamic}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />

      {!isPending && totalPages > 1 && (
        <ProductsPagination
          currentPage={currentPage}
          visiblePages={visiblePages}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </main>
  );
}

export default Products;
