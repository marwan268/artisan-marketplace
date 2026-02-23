import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import NavbarSearch from "@/components/navbar/NavbarSearch";
import HomeCategoriesSection from "@/features/home/components/HomeCategoriesSection";
import HomeFeaturedProductsSection from "@/features/home/components/HomeFeaturedProductsSection";
import HomeHeroSection from "@/features/home/components/HomeHeroSection";
import HomeReviewsMarqueeSection from "@/features/home/components/HomeReviewsMarqueeSection";
import HomeStatsSection from "@/features/home/components/HomeStatsSection";
import HomeTopArtisansSection from "@/features/home/components/HomeTopArtisansSection";
import HomeWhyChooseSection from "@/features/home/components/HomeWhyChooseSection";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useFavoriteProducts } from "@/features/favorites/hooks/use-favorite-products";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { useGetArtisans } from "@/features/users/api/use-get-artisans";
import { getAllProducts, type Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

function Home() {
  const { i18n, t } = useTranslation();
  const addProduct = useCartStore((state) => state.addProduct);
  const { data: categoriesResponse } = useGetCategories();
  const { data: artisansResponse, isPending: isArtisansPending } =
    useGetArtisans();
  const { favoriteIds, toggleFavoriteById } = useFavoriteProducts();
  const { data: productsResponse, isPending } = useGetProducts({
    page: 1,
    limit: 8,
    sort: "-createdAt",
  });
  const [showAllCategories, setShowAllCategories] = useState(false);

  const categories = categoriesResponse?.data?.categories ?? [];
  const products = productsResponse?.data?.products ?? [];
  const artisans = artisansResponse?.data?.artisans ?? [];

  const topArtisans = useMemo(() => {
    return [...artisans]
      .sort((a, b) => {
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        if (b.totalReviews !== a.totalReviews) {
          return b.totalReviews - a.totalReviews;
        }
        return b.productCount - a.productCount;
      })
      .slice(0, 3);
  }, [artisans]);

  const artisanCountFromVisibleProducts = useMemo(() => {
    return new Set(
      products.map((product) => product.seller?._id).filter(Boolean),
    ).size;
  }, [products]);

  const homeTexts = useMemo(() => {
    const texts: string[] = [];
    categories.forEach((category) => {
      if (category.name) texts.push(category.name);
    });
    products.forEach((product) => {
      if (product.name) texts.push(product.name);
      if (product.description) texts.push(product.description);
    });
    artisans.forEach((artisan) => {
      if (artisan.specialty) texts.push(artisan.specialty);
      if (artisan.location) texts.push(artisan.location);
      if (artisan.bio) texts.push(artisan.bio);
    });
    return texts;
  }, [artisans, categories, products]);

  const { t: translateDynamic } = useBatchTranslation(
    homeTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const { data: allArtisanCount } = useQuery({
    queryKey: ["home", "all-artisans-count"],
    queryFn: async () => {
      const limit = 100;
      const firstPage = await getAllProducts({
        page: 1,
        limit,
        sort: "-createdAt",
      });

      const totalPages = firstPage.pages ?? 1;
      const allProducts = [...(firstPage.data?.products ?? [])];

      if (totalPages > 1) {
        const remainingRequests = Array.from(
          { length: totalPages - 1 },
          (_, index) =>
            getAllProducts({
              page: index + 2,
              limit,
              sort: "-createdAt",
            }),
        );

        const remainingPages = await Promise.all(remainingRequests);
        remainingPages.forEach((pageResponse) => {
          allProducts.push(...(pageResponse.data?.products ?? []));
        });
      }

      const sellerIds = new Set(
        allProducts
          .map((product) => {
            const seller = product.seller as unknown;
            if (!seller) return null;
            if (typeof seller === "string") return seller;
            return (seller as { _id?: string })._id ?? null;
          })
          .filter(Boolean),
      );

      return sellerIds.size;
    },
    staleTime: 5 * 60 * 1000,
  });

  const productsCount = productsResponse?.total ?? products.length;
  const activeArtisansCount =
    allArtisanCount ?? artisanCountFromVisibleProducts;
  const categoriesCount = categoriesResponse?.results ?? categories.length;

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
    <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-10 lg:pt-10 lg:pb-4">
      <HomeHeroSection />
      <section className="-mt-4 rounded-3xl border border-border/70 bg-card/90 p-4 shadow-md backdrop-blur sm:p-5">
        <NavbarSearch variant="hero" className="w-full" />
      </section>

      <HomeCategoriesSection
        categories={categories}
        showAll={showAllCategories}
        onToggleShowAll={() => setShowAllCategories((prev) => !prev)}
        getCategoryLabel={translateDynamic}
      />

      <HomeFeaturedProductsSection
        products={products}
        isPending={isPending}
        favoriteIds={favoriteIds}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        getProductText={translateDynamic}
      />

      <HomeTopArtisansSection
        artisans={topArtisans}
        isPending={isArtisansPending}
        getText={translateDynamic}
      />

      <HomeReviewsMarqueeSection
        products={products}
        getProductText={translateDynamic}
      />

      <HomeStatsSection
        productsCount={productsCount}
        artisansCount={activeArtisansCount}
        categoriesCount={categoriesCount}
      />

      <HomeWhyChooseSection />
    </main>
  );
}

export default Home;
