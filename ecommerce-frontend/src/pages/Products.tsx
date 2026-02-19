/* eslint-disable react-hooks/set-state-in-effect */
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PackageSearch } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import ProductCard from "@/features/products/components/ProductCard";
import ProductsFilters from "@/features/products/components/ProductsFilters";
import ProductsPagination from "@/features/products/components/ProductsPagination";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";
import {
  FAVORITES_KEY,
  ITEMS_PER_PAGE,
  getPageWindow,
  parseCategoriesParam,
} from "@/features/products/utils/products-filters";

const searchSchema = z
  .string()
  .trim()
  .min(3, "Search must be at least 3 characters.");

function Products() {
  const { i18n } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") ?? "",
  );
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  });

  const currentPage = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const selectedCategories = parseCategoriesParam(searchParams);
  const selectedSort = searchParams.get("sort") ?? "-createdAt";
  const appliedSearch = searchParams.get("search") ?? "";

  const { data: categoriesResponse } = useGetCategories();
  const categories = categoriesResponse?.data?.categories ?? [];

  const { data: productsResponse, isPending } = useGetProducts({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    sort: selectedSort,
    ...(appliedSearch ? { search: appliedSearch } : {}),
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
    setSearchInput(appliedSearch);
    setSearchError(null);
  }, [appliedSearch]);

  useEffect(() => {
    if (selectedCategories.length > 0) {
      setIsCategoriesOpen(true);
    }
  }, [selectedCategories.length]);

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

  const updateParams = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "" || value === "all") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleCategoryChange = (categoryId: string, isChecked: boolean) => {
    const nextCategories = isChecked
      ? [...selectedCategories.filter((id) => id !== categoryId), categoryId]
      : selectedCategories.filter((id) => id !== categoryId);

    updateParams({
      categories: nextCategories.length > 0 ? nextCategories.join(",") : null,
      category: null,
      page: 1,
    });
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchInput.trim();

    if (!trimmed) {
      setSearchError(null);
      updateParams({ search: null, page: 1 });
      return;
    }

    const parsed = searchSchema.safeParse(trimmed);
    if (!parsed.success) {
      setSearchError(
        parsed.error.issues[0]?.message ?? "Invalid search input.",
      );
      return;
    }

    setSearchError(null);
    updateParams({ search: trimmed, page: 1 });
  };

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
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          Products
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover artisan products with smart filtering and quick add-to-cart.
        </p>
      </div>

      <ProductsFilters
        searchInput={searchInput}
        searchError={searchError}
        selectedSort={selectedSort}
        selectedCategories={selectedCategories}
        categories={categories}
        getCategoryLabel={translateDynamic}
        isCategoriesOpen={isCategoriesOpen}
        onSearchInputChange={(value) => {
          setSearchInput(value);
          if (searchError) setSearchError(null);
        }}
        onSearchSubmit={handleSearchSubmit}
        onSortChange={(value) => updateParams({ sort: value, page: 1 })}
        onReset={() => {
          setSearchInput("");
          setSearchError(null);
          setSearchParams(new URLSearchParams());
        }}
        onToggleCategoriesOpen={() => setIsCategoriesOpen((prev) => !prev)}
        onCategoryChange={handleCategoryChange}
      />

      {isPending && (
        <div className="flex min-h-[240px] items-center justify-center">
          <div className="flex items-center gap-3 rounded-full border border-border/70 bg-card px-5 py-3 shadow-sm">
            <Spinner className="size-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Loading products...</span>
          </div>
        </div>
      )}

      {!isPending && products.length === 0 && (
        <Card className="mx-auto max-w-xl rounded-2xl border-border/70">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="rounded-full bg-muted p-3">
              <PackageSearch className="h-7 w-7 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">No products found</h2>
              <p className="text-sm text-muted-foreground">
                Try removing some filters or go back home to explore featured products.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setSearchError(null);
                  setSearchParams(new URLSearchParams());
                }}
              >
                Clear filters
              </Button>
              <Button asChild>
                <Link to="/">Back home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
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

      {!isPending && totalPages > 1 && (
        <ProductsPagination
          currentPage={currentPage}
          visiblePages={visiblePages}
          totalPages={totalPages}
          onPageChange={(page) => updateParams({ page })}
        />
      )}
    </main>
  );
}

export default Products;
