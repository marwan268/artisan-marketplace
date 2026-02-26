import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CartItem } from "@/stores/cart.store";
import { useCurrencyFormatter } from "@/lib/currency";

interface CheckoutOrderSummaryCardProps {
  items: CartItem[];
  subtotal: number;
  shippingPrice: number;
  taxPrice: number;
  total: number;
  isPending: boolean;
  translateDynamic: (text: string) => string;
}

function CheckoutOrderSummaryCard({
  items,
  subtotal,
  shippingPrice,
  taxPrice,
  total,
  isPending,
  translateDynamic,
}: CheckoutOrderSummaryCardProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useCurrencyFormatter();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>{t("checkout.orderSummary")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-h-56 space-y-3 overflow-auto pr-1">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between gap-2 text-sm">
              <span className="line-clamp-1 flex-1">
                {translateDynamic(item.name)} x{item.quantity}
              </span>
              <span className="font-medium">{formatCurrency(item.quantity * item.price)}</span>
            </div>
          ))}
        </div>
        <div className="h-px bg-border" />
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("checkout.subtotal")}</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("checkout.shipping")}</span>
          <span>{formatCurrency(shippingPrice)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("checkout.tax")}</span>
          <span>{formatCurrency(taxPrice)}</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex items-center justify-between">
          <span className="font-semibold">{t("checkout.total")}</span>
          <span className="text-lg font-bold">{formatCurrency(total)}</span>
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? t("checkout.placingOrder") : t("checkout.placeOrder")}
        </Button>
        <Button type="button" variant="outline" className="w-full" asChild>
          <Link to="/cart">{t("checkout.backToCart")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default CheckoutOrderSummaryCard;
