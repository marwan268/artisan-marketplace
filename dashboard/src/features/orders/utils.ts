import type { Order, OrderStatus, OrderUserRef } from "@/services/api/orders";

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  confirmed: "border-violet-300 bg-violet-50 text-violet-700",
  shipped: "border-sky-300 bg-sky-50 text-sky-700",
  delivered: "border-emerald-300 bg-emerald-50 text-emerald-700",
  cancelled: "border-rose-300 bg-rose-50 text-rose-700",
};

export const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "shipped",
  shipped: "delivered",
};

export const NEXT_STATUS_LABELS: Partial<Record<OrderStatus, string>> = {
  pending: "Confirm order",
  confirmed: "Mark as shipped",
  shipped: "Mark as delivered",
};

export const formatOrderNumber = (order: Order) => {
  if (order.orderNumber) return order.orderNumber;
  const id = order._id ?? order.id;
  if (!id) return "N/A";
  return `ORD-${id.slice(-6).toUpperCase()}`;
};

export const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
};

export const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const formatAmount = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export const formatCustomerName = (user: Order["user"]) => {
  if (!user || typeof user === "string") return "Unknown";
  const ref = user as OrderUserRef;
  const name = `${ref.firstName ?? ""} ${ref.lastName ?? ""}`.trim();
  return name || ref.email || "Unknown";
};
