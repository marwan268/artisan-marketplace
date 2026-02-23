import { useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Order } from "@/services/api/orders";
import { OrderStatusBadge } from "./OrderStatusBadge";
import {
  formatAmount,
  formatCustomerName,
  formatDate,
  formatOrderNumber,
} from "@/features/orders/utils";

interface OrdersTableProps {
  orders: Order[];
}

export function OrdersTable({ orders }: OrdersTableProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">Order</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Customer</th>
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
            const orderId = order._id ?? order.id;
            return (
              <tr
                key={orderId}
                className={cn("border-b border-border/50 hover:bg-muted/20")}
              >
                <td className="px-4 py-3 font-medium text-foreground">
                  #{formatOrderNumber(order)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatCustomerName(order.user)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {order.orderItems.length} item{order.orderItems.length !== 1 ? "s" : ""}
                </td>
                <td className="px-4 py-3 font-medium text-foreground">
                  {formatAmount(order.totalPrice)}
                </td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                      order.isPaid
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-amber-300 bg-amber-50 text-amber-700",
                    )}
                  >
                    {order.isPaid ? "Paid" : "Unpaid"}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() => navigate(`/dashboard/orders/${orderId}`)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
