import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetMyOrders } from "@/features/orders/api/use-get-my-orders";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Orders() {
  const { t, i18n } = useTranslation();
  const { data, isPending } = useGetMyOrders();
  const orders = data?.data?.orders ?? [];
  const orderItemNames = orders.flatMap((order) =>
    (order.orderItems ?? []).map((item) => item.name).filter(Boolean),
  );
  const { t: translateDynamic } = useBatchTranslation(
    orderItemNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-2xl font-semibold text-foreground">{t("orders.orders")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("orders.trackOrders")}</p>

      {isPending && (
        <p className="mt-6 text-sm text-muted-foreground">{t("orders.loadingOrders")}</p>
      )}

      {!isPending && orders.length === 0 && (
        <Card className="mt-6 rounded-2xl border-border/70">
          <CardContent className="space-y-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">{t("orders.noOrders")}</p>
            <Link to="/products" className="text-sm font-medium text-primary hover:underline">
              {t("orders.exploreProducts")}
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 space-y-4">
        {orders.map((order) => {
          const id = order.id ?? order._id ?? "";
          return (
            <Card key={id} className="rounded-2xl border-border/70">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  {order.orderNumber || `Order ${id.slice(-8)}`}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <span className="text-muted-foreground">
                    {t("orders.status")}:{" "}
                    <span className="font-medium text-foreground">{order.status}</span>
                  </span>
                  <span className="text-muted-foreground">
                    {t("orders.total")}:{" "}
                    <span className="font-medium text-foreground">
                      {formatCurrency(order.totalPrice ?? 0)}
                    </span>
                  </span>
                  <span className="text-muted-foreground">
                    {t("orders.items")}:{" "}
                    <span className="font-medium text-foreground">
                      {order.orderItems?.length ?? 0}
                    </span>
                  </span>
                </div>
                <div className="space-y-1">
                  {(order.orderItems ?? []).slice(0, 3).map((item, idx) => (
                    <p key={`${id}-item-${idx}`} className="text-muted-foreground">
                      {translateDynamic(item.name)} x{item.quantity}
                    </p>
                  ))}
                </div>
                <div>
                  <Link
                    to={`/orders/${id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {t("orders.viewDetails")}
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}

export default Orders;
