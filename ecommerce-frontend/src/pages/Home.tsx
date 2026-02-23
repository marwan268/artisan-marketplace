import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import NavbarSearch from "@/components/navbar/NavbarSearch";
import HomeBecomeSellerSection from "@/features/home/components/HomeBecomeSellerSection";
import HomeCategoriesSection from "@/features/home/components/HomeCategoriesSection";
import HomeFaqSection from "@/features/home/components/HomeFaqSection";
import HomeFeaturedProductsSection from "@/features/home/components/HomeFeaturedProductsSection";
import HomeHeroSection from "@/features/home/components/HomeHeroSection";
import HomeHowItWorksSection from "@/features/home/components/HomeHowItWorksSection";
import HomeReviewsMarqueeSection from "@/features/home/components/HomeReviewsMarqueeSection";
import HomeTopArtisansSection from "@/features/home/components/HomeTopArtisansSection";
import HomeTrustStrip from "@/features/home/components/HomeTrustStrip";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useFavoriteProducts } from "@/features/favorites/hooks/use-favorite-products";
import { useGetProducts } from "@/features/products/api/use-get-products";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { useGetArtisans } from "@/features/users/api/use-get-artisans";
import { type Product } from "@/services/api/products";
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
      <HomeTrustStrip />
      <HomeHowItWorksSection />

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

      <HomeBecomeSellerSection />

      <HomeFaqSection />
    </main>
  );
}

export default Home;
