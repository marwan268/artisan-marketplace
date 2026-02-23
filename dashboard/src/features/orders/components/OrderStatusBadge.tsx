import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/services/api/orders";
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/features/orders/utils";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        STATUS_BADGE_CLASSES[status] ?? "border-gray-300 bg-gray-50 text-gray-700",
        className,
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
