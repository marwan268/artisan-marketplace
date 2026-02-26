import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OrderItem } from "@/services/api/orders";
import { useCurrencyFormatter } from "@/lib/currency";

interface OrderItemsCardProps {
  orderId: string;
  items: OrderItem[];
  translateDynamic: (text: string) => string;
  getOrderItemProductId: (
    product: string | { _id?: string; id?: string } | undefined,
  ) => string | null;
}

function OrderItemsCard({
  orderId,
  items,
  translateDynamic,
  getOrderItemProductId,
}: OrderItemsCardProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useCurrencyFormatter();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle className="text-base">Items</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item, idx) => {
          const productId = getOrderItemProductId(item.product);
          return (
            <div
              key={`${orderId}-item-${idx}`}
              className="flex items-start justify-between gap-4 border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
            >
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-lg border border-border/60 bg-muted">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div>
                  {productId ? (
                    <Link
                      to={`/products/${productId}`}
                      className="font-medium text-foreground transition hover:text-primary"
                    >
                      {translateDynamic(item.name)}
                    </Link>
                  ) : (
                    <p className="font-medium text-foreground">{translateDynamic(item.name)}</p>
                  )}
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  {productId && (
                    <Link
                      to={`/products/${productId}`}
                      className="inline-flex text-xs text-primary hover:underline"
                    >
                      {t("productsPage.viewDetails")}
                    </Link>
                  )}
                </div>
              </div>
              <p className="text-sm font-medium text-foreground">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default OrderItemsCard;
