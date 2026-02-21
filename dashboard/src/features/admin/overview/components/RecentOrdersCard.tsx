import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatAmount,
  formatDate,
  formatOrderNumber,
  formatStatusLabel,
  formatUserName,
  getStatusBadgeClassName,
} from "@/features/admin/overview/utils";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import type { OverviewOrder } from "@/services/api/overview";

interface RecentOrdersCardProps {
  role: OverviewRole;
  orders: OverviewOrder[];
  isLoading: boolean;
}

function RecentOrdersCard({ role, orders, isLoading }: RecentOrdersCardProps) {
  return (
    <Card className="rounded-2xl border-border/70 lg:col-span-2">
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>
          {role === "admin"
            ? "Latest marketplace orders across all sellers."
            : "Latest orders for your store."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Loading overview data...
          </div>
        ) : orders.length === 0 ? (
          <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            No orders found yet.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 6).map((order) => (
              <div
                key={order.id ?? order._id}
                className="rounded-xl border border-border/70 bg-muted/20 px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">#{formatOrderNumber(order)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClassName(order.status)}`}
                  >
                    {formatStatusLabel(order.status)}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <p>
                    Buyer: <span className="text-foreground">{formatUserName(order.user)}</span>
                  </p>
                  {role === "admin" && (
                    <p>
                      Seller: <span className="text-foreground">{formatUserName(order.seller)}</span>
                    </p>
                  )}
                  <p>
                    Order value: <span className="text-foreground">{formatAmount(order.totalPrice)}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentOrdersCard;
