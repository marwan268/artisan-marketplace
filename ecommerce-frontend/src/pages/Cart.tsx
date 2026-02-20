import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { selectCartCount, selectCartSubtotal, useCartStore } from "@/stores/cart.store";

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Cart() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalItems = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectCartSubtotal);
  const itemTexts = items.map((item) => item.name).filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    itemTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const handleProceedToCheckout = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error(t("cart.signInRequired"));
      navigate("/?auth=login");
      return;
    }
    navigate("/checkout");
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)]">
          {t("cart.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("cart.itemCount", { count: totalItems })}
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <p className="text-lg font-medium text-foreground">{t("cart.emptyTitle")}</p>
            <p className="text-sm text-muted-foreground">
              {t("cart.emptyDescription")}
            </p>
            <Button asChild>
              <Link to="/products">{t("cart.continueShopping")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <section className="space-y-4">
            {items.map((item) => (
              <Card
                key={item.productId}
                className="rounded-2xl border-border/70 py-0 shadow-sm"
              >
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-24 overflow-hidden rounded-xl border border-border/60 bg-muted">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={translateDynamic(item.name)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                          {t("cart.noImage")}
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="line-clamp-1 text-base font-semibold text-foreground transition hover:text-primary"
                      >
                        {translateDynamic(item.name)}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.artisanName}</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="inline-flex h-10 items-center rounded-md border border-border bg-background">
                      <button
                        type="button"
                        aria-label={t("cart.decreaseQuantity")}
                        className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground"
                        onClick={() => setQuantity(item.productId, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="inline-flex w-10 items-center justify-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={t("cart.increaseQuantity")}
                        className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-40"
                        onClick={() => setQuantity(item.productId, item.quantity + 1)}
                        disabled={item.maxStock > 0 && item.quantity >= item.maxStock}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="min-w-20 text-right text-sm font-semibold text-foreground">
                      {formatCurrency(item.quantity * item.price)}
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        removeItem(item.productId);
                        toast.success(t("cart.removedToast"));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">{t("cart.summary")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("cart.items")}</span>
                  <span className="font-medium">{totalItems}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("cart.shipping")}</span>
                  <span className="font-medium">{t("cart.free")}</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold">{t("cart.total")}</span>
                  <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
                </div>
                <Button className="w-full" onClick={handleProceedToCheckout}>
                  {t("cart.proceedToCheckout")}
                </Button>
                <Button type="button" variant="outline" className="w-full" onClick={clearCart}>
                  {t("cart.clearCart")}
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
