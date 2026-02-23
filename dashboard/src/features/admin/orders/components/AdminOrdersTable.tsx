import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import {
  NEXT_STATUS_LABELS,
  NEXT_STATUS_MAP,
  formatAmount,
  formatDate,
  formatOrderNumber,
} from "@/features/orders/utils";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/services/api/orders";

type LoadingAction =
  | { type: "advance"; orderId: string }
  | { type: "paid"; orderId: string }
  | { type: "delete"; orderId: string }
  | null;

interface AdminOrdersTableProps {
  orders: Order[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  loadingAction: LoadingAction;
  onView: (order: Order) => void;
  onAdvance: (order: Order, nextStatus: OrderStatus) => void;
  onMarkPaid: (order: Order) => void;
  onDelete: (order: Order) => void;
}

const formatPerson = (entry: Order["user"] | Order["seller"]) => {
  if (!entry || typeof entry === "string") return "Unknown";
  const name = `${entry.firstName ?? ""} ${entry.lastName ?? ""}`.trim();
  return name || entry.email || "Unknown";
};

function AdminOrdersTable({
  orders,
  isLoading,
  isError,
  errorMessage,
  loadingAction,
  onView,
  onAdvance,
  onMarkPaid,
  onDelete,
}: AdminOrdersTableProps) {
  if (isLoading) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <LoaderCircle className="size-4 animate-spin" />
          Loading orders...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {errorMessage}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        No orders found for this filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/70">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">Order</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Customer</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Artisan</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Items</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Total</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Payment</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Date</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const orderId = order._id ?? order.id ?? "";
            const nextStatus = NEXT_STATUS_MAP[order.status];
            const nextLabel = nextStatus ? NEXT_STATUS_LABELS[order.status] : null;
            const canMarkPaid = order.isDelivered && !order.isPaid;
            const canDelete = order.status === "pending" || order.status === "cancelled";

            const isAdvancing =
              loadingAction?.type === "advance" && loadingAction.orderId === orderId;
            const isPaying = loadingAction?.type === "paid" && loadingAction.orderId === orderId;
            const isDeleting =
              loadingAction?.type === "delete" && loadingAction.orderId === orderId;

            return (
              <tr key={orderId} className={cn("border-b border-border/50 hover:bg-muted/20")}>
                <td className="px-4 py-3 font-medium text-foreground">#{formatOrderNumber(order)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatPerson(order.user)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatPerson(order.seller)}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {order.orderItems.length} item{order.orderItems.length === 1 ? "" : "s"}
                </td>
                <td className="px-4 py-3 font-medium text-foreground">{formatAmount(order.totalPrice)}</td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-xs",
                      order.isPaid
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-amber-300 bg-amber-50 text-amber-700",
                    )}
                  >
                    {order.isPaid ? "Paid" : "Unpaid"}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => onView(order)}>
                      View
                    </Button>

                    {nextStatus && nextLabel && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onAdvance(order, nextStatus)}
                        disabled={Boolean(loadingAction)}
                      >
                        {isAdvancing && <LoaderCircle className="size-4 animate-spin" />}
                        {nextLabel}
                      </Button>
                    )}

                    {canMarkPaid && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                        onClick={() => onMarkPaid(order)}
                        disabled={Boolean(loadingAction)}
                      >
                        {isPaying && <LoaderCircle className="size-4 animate-spin" />}
                        Mark paid
                      </Button>
                    )}

                    {canDelete && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-rose-300 text-rose-700 hover:bg-rose-50"
                        onClick={() => onDelete(order)}
                        disabled={Boolean(loadingAction)}
                      >
                        {isDeleting && <LoaderCircle className="size-4 animate-spin" />}
                        Delete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AdminOrdersTable;
