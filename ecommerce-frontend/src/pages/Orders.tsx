import { Link } from "react-router-dom";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetMyOrders } from "@/features/orders/api/use-get-my-orders";

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Orders() {
  const { data, isPending } = useGetMyOrders();
  const orders = data?.data?.orders ?? [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
      <p className="mt-2 text-sm text-muted-foreground">Track your current and past orders.</p>

      {isPending && <p className="mt-6 text-sm text-muted-foreground">Loading your orders...</p>}

      {!isPending && orders.length === 0 && (
        <Card className="mt-6 rounded-2xl border-border/70">
          <CardContent className="space-y-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">You have no orders yet.</p>
            <Link to="/products" className="text-sm font-medium text-primary hover:underline">
              Explore products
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
                    Status: <span className="font-medium text-foreground">{order.status}</span>
                  </span>
                  <span className="text-muted-foreground">
                    Total: <span className="font-medium text-foreground">{formatCurrency(order.totalPrice ?? 0)}</span>
                  </span>
                  <span className="text-muted-foreground">
                    Items: <span className="font-medium text-foreground">{order.orderItems?.length ?? 0}</span>
                  </span>
                </div>
                <div className="space-y-1">
                  {(order.orderItems ?? []).slice(0, 3).map((item, idx) => (
                    <p key={`${id}-item-${idx}`} className="text-muted-foreground">
                      {item.name} x{item.quantity}
                    </p>
                  ))}
                </div>
                <div>
                  <Link
                    to={`/orders/${id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View details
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
