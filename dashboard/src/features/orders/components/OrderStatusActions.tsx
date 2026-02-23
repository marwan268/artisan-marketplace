import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/services/api/orders";
import { useAdminMarkOrderPaid } from "@/features/orders/api/use-admin-mark-order-paid";
import { useAdminUpdateOrderStatus } from "@/features/orders/api/use-admin-update-order-status";
import { useUpdateOrderStatus } from "@/features/orders/api/use-update-order-status";
import { useMarkOrderPaid } from "@/features/orders/api/use-mark-order-paid";
import { NEXT_STATUS_LABELS, NEXT_STATUS_MAP, STATUS_LABELS } from "@/features/orders/utils";

interface OrderStatusActionsProps {
  order: Order;
  mode?: "artisan" | "admin";
  onSuccess?: () => void;
}

export function OrderStatusActions({
  order,
  mode = "artisan",
  onSuccess,
}: OrderStatusActionsProps) {
  const orderId = order._id ?? order.id!;
  const artisanUpdateStatus = useUpdateOrderStatus();
  const artisanMarkPaid = useMarkOrderPaid();
  const adminUpdateStatus = useAdminUpdateOrderStatus();
  const adminMarkPaid = useAdminMarkOrderPaid();

  const updateStatus = mode === "admin" ? adminUpdateStatus : artisanUpdateStatus;
  const markPaid = mode === "admin" ? adminMarkPaid : artisanMarkPaid;

  const [confirmAction, setConfirmAction] = useState<
    | { type: "status"; status: OrderStatus }
    | { type: "cancel" }
    | { type: "paid" }
    | null
  >(null);

  const nextStatus = NEXT_STATUS_MAP[order.status];
  const nextLabel = NEXT_STATUS_LABELS[order.status];
  const canCancel = order.status === "pending" || order.status === "confirmed";
  const canMarkPaid = order.isDelivered && !order.isPaid;

  const handleConfirm = () => {
    if (!confirmAction) return;

    if (confirmAction.type === "status") {
      const targetStatus = confirmAction.status;
      updateStatus.mutate(
        { id: orderId, status: targetStatus },
        {
          onSuccess: () => {
            setConfirmAction(null);
            toast.success(`Order updated to ${STATUS_LABELS[targetStatus]}`);
            onSuccess?.();
          },
          onError: () => {
            toast.error("Failed to update order status. Please try again.");
          },
        },
      );
    } else if (confirmAction.type === "cancel") {
      updateStatus.mutate(
        { id: orderId, status: "cancelled" },
        {
          onSuccess: () => {
            setConfirmAction(null);
            toast.success("Order has been cancelled");
            onSuccess?.();
          },
          onError: () => {
            toast.error("Failed to cancel order. Please try again.");
          },
        },
      );
    } else if (confirmAction.type === "paid") {
      markPaid.mutate(orderId, {
        onSuccess: () => {
          setConfirmAction(null);
          toast.success("Order marked as paid");
          onSuccess?.();
        },
        onError: () => {
          toast.error("Failed to mark order as paid. Please try again.");
        },
      });
    }
  };

  const isLoading = updateStatus.isPending || markPaid.isPending;

  const confirmTitle =
    confirmAction?.type === "cancel"
      ? "Cancel order"
      : confirmAction?.type === "paid"
        ? "Mark as paid"
        : confirmAction?.type === "status"
          ? `Update to ${STATUS_LABELS[confirmAction.status]}`
          : "";

  const confirmDescription =
    confirmAction?.type === "cancel"
      ? "Are you sure you want to cancel this order? Stock will be restored for all items."
      : confirmAction?.type === "paid"
        ? "Confirm that cash payment has been received for this order."
        : confirmAction?.type === "status"
          ? `Change order status to "${STATUS_LABELS[confirmAction.status]}"?`
          : "";

  if (order.status === "delivered" && order.isPaid) {
    return (
      <p className="text-sm text-emerald-700 font-medium">
        Order completed
      </p>
    );
  }

  if (order.status === "cancelled") {
    return (
      <p className="text-sm text-rose-700 font-medium">
        Order cancelled
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {nextStatus && nextLabel && (
          <Button
            size="sm"
            onClick={() => setConfirmAction({ type: "status", status: nextStatus })}
            disabled={isLoading}
          >
            {isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {nextLabel}
          </Button>
        )}

        {canMarkPaid && (
          <Button
            size="sm"
            variant="outline"
            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            onClick={() => setConfirmAction({ type: "paid" })}
            disabled={isLoading}
          >
            Mark as paid
          </Button>
        )}

        {canCancel && (
          <Button
            size="sm"
            variant="outline"
            className={cn("border-rose-300 text-rose-700 hover:bg-rose-50")}
            onClick={() => setConfirmAction({ type: "cancel" })}
            disabled={isLoading}
          >
            Cancel order
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel="Confirm"
        cancelLabel="Go back"
        variant={confirmAction?.type === "cancel" ? "danger" : "default"}
        loading={isLoading}
        onConfirm={handleConfirm}
      />
    </>
  );
}
