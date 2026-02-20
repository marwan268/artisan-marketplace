import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Clock3,
  Grid3X3,
  Hammer,
  HandHeart,
  Instagram,
  Leaf,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CountingNumber } from "@/components/ui/counting-number";
import { Separator } from "@/components/ui/separator";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useGetProducts } from "@/features/products/api/use-get-products";
import ProductCard from "@/features/products/components/ProductCard";
import { FAVORITES_KEY } from "@/features/products/utils/products-filters";
import { getAllProducts, type Product } from "@/services/api/products";
import { useCartStore } from "@/stores/cart.store";

const categoryImagePool = [
  "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1601055903647-ddf1ee9701b5?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1526827826797-7b05204a22ef?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1452423668729-43a98052d3ee?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1545231027-637d2f6210f8?auto=format&fit=crop&w=1200&q=80",
];

const getCategoryImage = (name: string, index: number) => {
  const normalized = name.toLowerCase();
  if (normalized.includes("jewel")) {
    return "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80";
  }
  if (normalized.includes("ceramic") || normalized.includes("potter")) {
    return "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80";
  }
  if (normalized.includes("textile") || normalized.includes("fabric")) {
    return "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=80";
  }
  if (normalized.includes("wood")) {
    return "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=1200&q=80";
  }
  return categoryImagePool[index % categoryImagePool.length];
};

function Home() {
  const addProduct = useCartStore((state) => state.addProduct);
  const { data: categoriesResponse } = useGetCategories();
  const { data: productsResponse, isPending } = useGetProducts({
    page: 1,
    limit: 8,
    sort: "-createdAt",
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  });

  const categories = categoriesResponse?.data?.categories ?? [];
  const products = productsResponse?.data?.products ?? [];
  const featuredProducts = products.slice(0, 8);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const spotlightCategories = showAllCategories
    ? categories.slice(0, 6)
    : categories.slice(0, 3);
  const visibleFeaturedProducts = showAllProducts
    ? featuredProducts
    : featuredProducts.slice(0, 3);

  const artisanCountFromVisibleProducts = useMemo(() => {
    return new Set(
      products.map((product) => product.seller?._id).filter(Boolean),
    ).size;
  }, [products]);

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
    <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-10 lg:pt-10 lg:pb-4">
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-stone-900 p-6 shadow-sm sm:p-8 lg:p-10">
        <img
          src="https://images.unsplash.com/photo-1464699908537-0954e50791ee?auto=format&fit=crop&w=2000&q=80"
          alt="Artisan shaping clay in a studio"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-stone-900/75 via-amber-950/50 to-stone-700/40" />

        <div className="relative">
          <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-700">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              <Hammer className="h-3.5 w-3.5 text-amber-300" />
              Handcrafted goods from independent artisans
            </p>

            <h1 className="mt-4 text-3xl font-semibold leading-tight text-white [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
              Discover stories, not just products.
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-100 sm:text-base">
              Explore a curated marketplace where makers from around the world
              share authentic creations. Shop unique pieces, support small
              businesses, and bring thoughtful design home.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-7">
                <Link to="/products">
                  Start shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-7">
                <Link to="/artisans">Meet our artisans</Link>
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-stone-100">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
                <BadgeCheck className="h-4 w-4 text-amber-300" />
                Verified sellers
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
                <Truck className="h-4 w-4 text-amber-300" />
                Secure delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
                <Leaf className="h-4 w-4 text-amber-300" />
                Sustainable craft
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
              Shop by category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse curated collections tailored to every style and occasion.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/products">
              View all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spotlightCategories.length === 0 && (
            <Card className="rounded-2xl border-border/70 sm:col-span-2 lg:col-span-3">
              <CardContent className="py-8 text-sm text-muted-foreground">
                Categories will appear here once they are available.
              </CardContent>
            </Card>
          )}

          {spotlightCategories.map((category, index) => {
            const categoryId = category.id ?? category._id;
            const categoryImage = getCategoryImage(category.name, index);
            return (
              <Link
                key={categoryId}
                to={`/products?category=${categoryId}`}
                className="group"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <Card className="animate-in fade-in-0 slide-in-from-bottom-2 h-full overflow-hidden rounded-2xl border-border/70 bg-card/70 py-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                  <CardContent className="relative overflow-hidden px-0 py-0">
                    <div className="relative aspect-[16/10]">
                      <img
                        src={categoryImage}
                        alt={`${category.name} category`}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/35" />
                    </div>
                    <div className="relative flex items-start justify-between gap-3 px-5 py-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Category
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-foreground [font-family:var(--font-display)]">
                          {category.name}
                        </h3>
                      </div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-background/70 text-foreground">
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {categories.length > 3 && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setShowAllCategories((prev) => !prev)}
            >
              {showAllCategories ? "Show less" : "Show more"}
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
              Featured arrivals
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fresh picks from the latest artisan drops.
            </p>
          </div>
          <Button asChild variant="link" className="px-0 text-sm">
            <Link to="/products">
              Browse catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {isPending && (
          <Card className="rounded-2xl border-border/70">
            <CardContent className="py-8 text-sm text-muted-foreground">
              Loading featured products...
            </CardContent>
          </Card>
        )}

        {!isPending && featuredProducts.length === 0 && (
          <Card className="rounded-2xl border-border/70">
            <CardContent className="py-8 text-sm text-muted-foreground">
              No products available yet. Check back soon.
            </CardContent>
          </Card>
        )}

        {!isPending && featuredProducts.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleFeaturedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isFavorite={favoriteIds.includes(product._id)}
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}

        {!isPending && featuredProducts.length > 3 && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setShowAllProducts((prev) => !prev)}
            >
              {showAllProducts ? "Show less" : "Show more"}
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            Marketplace at a glance
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A quick view of current platform activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
            <CardContent className="p-4">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Boxes className="h-5 w-5" />
              </div>
              <p className="text-xs text-muted-foreground">Products live</p>
              <CountingNumber
                value={productsCount}
                className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
              />
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
            <CardContent className="p-4">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Users className="h-5 w-5" />
              </div>
              <p className="text-xs text-muted-foreground">Active artisans</p>
              <CountingNumber
                value={activeArtisansCount}
                className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
              />
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
            <CardContent className="p-4">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Grid3X3 className="h-5 w-5" />
              </div>
              <p className="text-xs text-muted-foreground">Categories</p>
              <CountingNumber
                value={categoriesCount}
                className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
              />
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
            <CardContent className="p-4">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Clock3 className="h-5 w-5" />
              </div>
              <p className="text-xs text-muted-foreground">Support response</p>
              <CountingNumber
                value={24}
                prefix="< "
                suffix="h"
                className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            Why shoppers choose Artisan Marketplace
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            We combine transparent sourcing, secure shopping, and direct
            support for independent makers so every purchase has lasting value.
          </p>
        </div>

        <Separator />

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
            <CardContent className="p-5">
              <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-border/60 bg-muted">
                <img
                  src="https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1200&q=80"
                  alt="Artisan crafting by hand"
                  className="h-full w-full object-cover"
                />
              </div>
              <Store className="h-5 w-5 text-sky-600" />
              <h3 className="mt-3 text-base font-semibold text-foreground">
                Independent makers
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Shop directly from artisans and help small businesses grow.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
            <CardContent className="p-5">
              <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-border/60 bg-muted">
                <img
                  src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
                  alt="Secure checkout payment"
                  className="h-full w-full object-cover"
                />
              </div>
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h3 className="mt-3 text-base font-semibold text-foreground">
                Trusted checkout
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Reliable ordering with clear communication and protected
                deliveries.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
            <CardContent className="p-5">
              <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-border/60 bg-muted">
                <img
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80"
                  alt="Support team helping customers"
                  className="h-full w-full object-cover"
                />
              </div>
              <HandHeart className="h-5 w-5 text-rose-600" />
              <h3 className="mt-3 text-base font-semibold text-foreground">
                Human-centered support
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Real people ready to help with orders, returns, and custom
                requests.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer
        className="rounded-3xl border p-6 text-foreground sm:p-8"
        style={{
          backgroundColor: "var(--navbar-bg)",
          borderColor: "var(--navbar-border)",
        }}
      >
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <p className="text-2xl font-semibold tracking-tight [font-family:var(--font-display)]">
              LOGO
            </p>
            <p className="max-w-sm text-sm leading-7 text-muted-foreground">
              Curated handcrafted pieces from independent artisans, delivered
              with trusted service and human support.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
              Explore
            </h3>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link to="/products" className="text-muted-foreground hover:text-foreground">
                Products
              </Link>
              <Link to="/about" className="text-muted-foreground hover:text-foreground">
                About Us
              </Link>
              <Link to="/contact" className="text-muted-foreground hover:text-foreground">
                Contact
              </Link>
              <Link to="/cart" className="text-muted-foreground hover:text-foreground">
                Cart
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
              Contact
            </h3>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <p className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4" />
                support@artisanmarketplace.com
              </p>
              <p className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4" />
                +1 (555) 010-2040
              </p>
              <p className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                New York, United States
              </p>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-foreground transition hover:bg-accent"
              >
                <Instagram className="h-4 w-4" />
                Follow us
              </a>
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Artisan Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-foreground">
              Privacy
            </Link>
            <Link to="/contact" className="hover:text-foreground">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default Home;
