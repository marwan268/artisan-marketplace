import { useTranslation } from "react-i18next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Order } from "@/services/api/orders";
import { formatDate } from "@/features/orders/utils/order-format";
import { useCurrencyFormatter } from "@/lib/currency";

interface OrderSummaryCardProps {
  order: Order;
  sellerLabel: string;
}

function OrderSummaryCard({ order, sellerLabel }: OrderSummaryCardProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useCurrencyFormatter();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle className="text-base">{t("orders.summary")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Status</span>
          <span className="font-medium capitalize">{order.status}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Payment</span>
          <span className="font-medium">{order.isPaid ? "Paid" : "Cash on Delivery"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Seller</span>
          <span className="font-medium">{sellerLabel}</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Items</span>
          <span>{formatCurrency(order.itemsPrice ?? 0)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span>{formatCurrency(order.shippingPrice ?? 0)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Tax</span>
          <span>{formatCurrency(order.taxPrice ?? 0)}</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex items-center justify-between text-base font-semibold">
          <span>Total</span>
          <span>{formatCurrency(order.totalPrice ?? 0)}</span>
        </div>
        <div className="pt-2 text-xs text-muted-foreground">
          <p>Created: {formatDate(order.createdAt)}</p>
          {order.updatedAt && <p>Updated: {formatDate(order.updatedAt)}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default OrderSummaryCard;
