import { useState } from "react";
import { House, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useGetProduct } from "@/features/products/api/use-get-product";
import ProductReviewsSection from "@/features/reviews/components/ProductReviewsSection";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { useCartStore } from "@/stores/cart.store";

type DetailTab = "details" | "features" | "returns";

function ProductDetails() {
  const { t, i18n } = useTranslation();
  const { id = "" } = useParams();
  const { data: productResponse, isPending } = useGetProduct(id);
  const product = productResponse?.data?.product;
  const addProduct = useCartStore((state) => state.addProduct);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  const productId = product?._id ?? product?.id ?? id;
  const images = product?.images?.length ? product.images : [""];
  const activeImage = images[activeImageIndex] ?? images[0] ?? "";
  const dynamicTexts = [
    product?.name ?? "",
    product?.description ?? "",
    ...(product?.categories?.map((category) => category.name) ?? []),
    ...(product?.tags ?? []),
  ];
  const { t: translateDynamic } = useBatchTranslation(
    dynamicTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const handleAddToCart = () => {
    if (!product || product.quantity <= 0) {
      toast.error(t("productDetails.outOfStockToast"));
      return;
    }
    addProduct(product, quantity);
    toast.success(t("productDetails.addedToCartToast"));
  };

  if (!id) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">{t("productDetails.invalidProductId")}</p>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="mx-auto flex min-h-[55vh] w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3 rounded-full border border-border/70 bg-card px-5 py-3 shadow-sm">
          <Spinner className="size-5 text-primary" />
          <span className="text-sm font-medium text-foreground">{t("productDetails.loadingProduct")}</span>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-10">
        <Card className="rounded-2xl border-border/70">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="rounded-full bg-muted p-3">
              <ShoppingCart className="h-7 w-7 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-foreground">{t("productDetails.unavailableTitle")}</h1>
              <p className="text-sm text-muted-foreground">
                {t("productDetails.unavailableDescription")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button asChild variant="outline">
                <Link to="/products">{t("productDetails.backToProducts")}</Link>
              </Button>
              <Button asChild>
                <Link to="/">
                  <House className="h-4 w-4" />
                  {t("productDetails.backHome")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <Link
        to="/products"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        {t("productDetails.backToProducts")}
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border/70 bg-muted">
            {activeImage ? (
              <img
                src={activeImage}
                alt={translateDynamic(product.name)}
                className="h-full w-full object-cover"
              />
            ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                  {t("productDetails.noImageAvailable")}
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {images.map((image, index) => (
              <button
                key={`${productId}-thumb-${index}`}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                className={cn(
                  "aspect-square overflow-hidden rounded-xl border bg-muted transition",
                  index === activeImageIndex
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border/70 hover:border-primary/40",
                )}
              >
                {image ? (
                  <img
                    src={image}
                    alt={`${translateDynamic(product.name)} thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                    {t("productDetails.na")}
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <h1 className="text-3xl font-semibold leading-tight text-foreground [font-family:var(--font-display)]">
              {translateDynamic(product.name)}
            </h1>
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-muted px-2 py-1 text-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{Number(product.ratingsAverage ?? 0).toFixed(1)}</span>
              <span className="text-muted-foreground">
                {t("productDetails.reviewsCount", {
                  count: product.ratingsQuantity ?? 0,
                })}
              </span>
            </div>
          </div>

          <div className="flex items-end gap-3">
            <p className="text-3xl font-bold text-foreground">
              ${product.price}
            </p>
            <p className="text-sm text-muted-foreground line-through">
              ${Math.round(product.price * 1.12)}
            </p>
          </div>

          <p className="text-sm leading-7 text-muted-foreground">
            {translateDynamic(product.description)}
          </p>

          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium text-foreground">{t("productDetails.artisan")}</span>{" "}
              <Link
                className="text-primary hover:underline"
                to={`/artisans/${product.seller?._id}`}
              >
                {product.seller?.firstName} {product.seller?.lastName}
              </Link>
            </p>
            {product.seller?.email && (
              <p>
                <span className="font-medium text-foreground">{t("productDetails.email")}</span>{" "}
                <span className="text-muted-foreground">
                  {product.seller.email}
                </span>
              </p>
            )}
            <p>
              <span className="font-medium text-foreground">{t("productDetails.availability")}</span>{" "}
              <span className="text-muted-foreground">
                {product.quantity > 0
                  ? t("productDetails.inStock", { count: product.quantity })
                  : t("productDetails.outOfStock")}
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">{t("productDetails.qty")}</p>
            <div className="flex items-center gap-2">
              <div className="inline-flex h-10 items-center rounded-md border border-border bg-background">
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-50"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="inline-flex w-10 items-center justify-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-50"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(product.quantity || 1, prev + 1),
                    )
                  }
                  disabled={
                    product.quantity <= 0 || quantity >= product.quantity
                  }
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                disabled={product.quantity <= 0}
              >
                <ShoppingCart className="h-4 w-4" />
                {t("productDetails.addToCart")}
              </Button>
            </div>
          </div>

          <div className="pt-3">
            <div className="border-b border-border">
              <div className="flex items-center gap-6 text-sm">
                <button
                  type="button"
                  onClick={() => setActiveTab("details")}
                  className={cn(
                    "border-b-2 pb-2 transition",
                    activeTab === "details"
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t("productDetails.details")}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("features")}
                  className={cn(
                    "border-b-2 pb-2 transition",
                    activeTab === "features"
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t("productDetails.features")}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("returns")}
                  className={cn(
                    "border-b-2 pb-2 transition",
                    activeTab === "returns"
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t("productDetails.returnsAndExchanges")}
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              {activeTab === "details" && (
                <div className="grid gap-2 sm:grid-cols-[150px_1fr]">
                  <span className="font-medium text-foreground">
                    {t("productDetails.categories")}
                  </span>
                  <span className="text-muted-foreground">
                    {product.categories
                      ?.map((category) => translateDynamic(category.name))
                      .join(", ") || t("productDetails.na")}
                  </span>

                  <span className="font-medium text-foreground">{t("productDetails.weight")}</span>
                  <span className="text-muted-foreground">
                    {product.weight ? `${product.weight} kg` : t("productDetails.na")}
                  </span>

                  <span className="font-medium text-foreground">
                    {t("productDetails.dimensions")}
                  </span>
                  <span className="text-muted-foreground">
                    {product.dimensions
                      ? `${product.dimensions.length} x ${product.dimensions.width} x ${product.dimensions.height} cm`
                      : t("productDetails.na")}
                  </span>

                  <span className="font-medium text-foreground">{t("productDetails.status")}</span>
                  <span className="text-muted-foreground">
                    {product.isActive ? t("productDetails.active") : t("productDetails.inactive")}
                  </span>
                </div>
              )}

              {activeTab === "features" && (
                <div className="grid gap-2 sm:grid-cols-[150px_1fr]">
                  <span className="font-medium text-foreground">{t("productDetails.tags")}</span>
                  <span className="text-muted-foreground">
                    {product.tags?.length
                      ? product.tags.map((tag) => translateDynamic(tag)).join(", ")
                      : t("productDetails.noTags")}
                  </span>

                  <span className="font-medium text-foreground">{t("productDetails.ratings")}</span>
                  <span className="text-muted-foreground">
                    {t("productDetails.ratingsSummary", {
                      average: Number(product.ratingsAverage ?? 0).toFixed(1),
                      count: product.ratingsQuantity ?? 0,
                    })}
                  </span>

                  <span className="font-medium text-foreground">
                    {t("productDetails.inTheBox")}
                  </span>
                  <span className="text-muted-foreground">
                    {t("productDetails.inTheBoxValue")}
                  </span>
                </div>
              )}

              {activeTab === "returns" && (
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    {t("productDetails.returnsLine1")}
                  </p>
                  <p>
                    {t("productDetails.returnsLine2")}
                  </p>
                  <p>
                    {t("productDetails.returnsLine3")}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <ProductReviewsSection
        productId={productId}
        description={product.description}
        sellerId={product.seller?._id}
      />
    </main>
  );
}

export default ProductDetails;
