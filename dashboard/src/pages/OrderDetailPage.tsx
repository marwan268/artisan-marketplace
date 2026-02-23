import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Package } from "lucide-react";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGetOrder } from "@/features/orders/api/use-get-order";
import { OrderStatusActions } from "@/features/orders/components/OrderStatusActions";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import {
  formatAmount,
  formatCustomerName,
  formatDateTime,
  formatOrderNumber,
} from "@/features/orders/utils";
import type { OrderItemProduct, OrderUserRef } from "@/services/api/orders";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import { cn } from "@/lib/utils";

function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  const currentUserQuery = useQuery({
    queryKey: ["auth", "current-user", token],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const effectiveUser = currentUserQuery.data?.data.user ?? user;
  const role: OverviewRole = effectiveUser?.role === "admin" ? "admin" : "artisan";
  const fullName =
    `${effectiveUser?.firstName ?? ""} ${effectiveUser?.lastName ?? ""}`.trim() ||
    "Marketplace User";
  const fetchedUser = currentUserQuery.data?.data.user;

  useEffect(() => {
    if (!fetchedUser) return;
    const currentUserId = user?.id ?? user?._id;
    const fetchedUserId = fetchedUser.id ?? fetchedUser._id;
    const hasUserChanged =
      currentUserId !== fetchedUserId ||
      user?.firstName !== fetchedUser.firstName ||
      user?.lastName !== fetchedUser.lastName ||
      user?.email !== fetchedUser.email ||
      user?.role !== fetchedUser.role;
    if (hasUserChanged) {
      setAuth({ user: fetchedUser });
    }
  }, [fetchedUser, setAuth, user]);

  const { data, isLoading, isError, error, refetch } = useGetOrder(id);
  const order = data?.data?.order;

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Order details"
      subtitle={order ? `#${formatOrderNumber(order)}` : "Loading…"}
    >
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5"
          onClick={() => navigate("/dashboard/orders")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          <span>Loading order…</span>
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 py-8 text-center text-sm text-rose-700">
          {error && typeof error === "object" && "message" in error
            ? String((error as { message: string }).message)
            : "Failed to load order."}
        </div>
      ) : !order ? (
        <div className="rounded-lg border border-border bg-muted/30 py-12 text-center text-sm text-muted-foreground">
          Order not found.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Main content */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            {/* Order header */}
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">
                      #{formatOrderNumber(order)}
                    </CardTitle>
                    <CardDescription>
                      Placed on {formatDateTime(order.createdAt)}
                    </CardDescription>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
              </CardHeader>
              <CardContent>
                <OrderStatusActions
                  order={order}
                  mode={role === "admin" ? "admin" : "artisan"}
                  onSuccess={() => refetch()}
                />
              </CardContent>
            </Card>

            {/* Order items */}
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.orderItems.map((item, idx) => {
                    const product =
                      typeof item.product === "object"
                        ? (item.product as OrderItemProduct)
                        : null;
                    const imageUrl =
                      product?.images?.[0] ?? item.image;

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-4 rounded-lg border border-border/50 bg-muted/10 p-3"
                      >
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt=""
                            className="h-14 w-14 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {item.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity} × {formatAmount(item.price)}
                          </p>
                        </div>
                        <p className="shrink-0 font-medium text-foreground">
                          {formatAmount(item.quantity * item.price)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="mt-4 space-y-2 border-t border-border/70 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatAmount(order.itemsPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{formatAmount(order.shippingPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatAmount(order.taxPrice)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border/70 pt-2 font-semibold">
                    <span>Total</span>
                    <span>{formatAmount(order.totalPrice)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-4">
            {/* Customer info */}
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Customer</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="font-medium">{formatCustomerName(order.user)}</dd>
                  </div>
                  {typeof order.user === "object" && (order.user as OrderUserRef).email && (
                    <div>
                      <dt className="text-muted-foreground">Email</dt>
                      <dd>{(order.user as OrderUserRef).email}</dd>
                    </div>
                  )}
                  {typeof order.user === "object" && (order.user as OrderUserRef).phone && (
                    <div>
                      <dt className="text-muted-foreground">Phone</dt>
                      <dd>{(order.user as OrderUserRef).phone}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>

            {/* Shipping address */}
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Shipping address</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm leading-relaxed">
                  <p className="font-medium">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p className="text-muted-foreground">{order.shippingAddress.address}</p>
                  <p className="text-muted-foreground">
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                  </p>
                  <p className="text-muted-foreground">{order.shippingAddress.country}</p>
                  <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                  {order.shippingAddress.email && (
                    <p className="text-muted-foreground">{order.shippingAddress.email}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Payment & delivery */}
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Payment & delivery</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Payment</dt>
                    <dd>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                          order.isPaid
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                            : "border-amber-300 bg-amber-50 text-amber-700",
                        )}
                      >
                        {order.isPaid ? "Paid" : "Cash on Delivery"}
                      </span>
                    </dd>
                  </div>
                  {order.isPaid && order.paidAt && (
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Paid at</dt>
                      <dd className="text-xs">{formatDateTime(order.paidAt)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Delivered</dt>
                    <dd>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                          order.isDelivered
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                            : "border-gray-300 bg-gray-50 text-gray-700",
                        )}
                      >
                        {order.isDelivered ? "Yes" : "No"}
                      </span>
                    </dd>
                  </div>
                  {order.isDelivered && order.deliveredAt && (
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Delivered at</dt>
                      <dd className="text-xs">{formatDateTime(order.deliveredAt)}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>

            {/* Notes */}
            {order.notes && (
              <Card className="rounded-2xl border-border/70">
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {order.notes}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default OrderDetailPage;
