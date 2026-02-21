import type { LucideIcon } from "lucide-react";

import type { OverviewOrder, OverviewUserRef } from "@/services/api/overview";

export type StatItem = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
};

type ApiErrorShape = {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

const countFormatter = new Intl.NumberFormat();
const amountFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatCount = (value: number | null) => {
  if (value === null) return "--";
  return countFormatter.format(value);
};

export const formatAmount = (value: number | null) => {
  if (value === null) return "--";
  return amountFormatter.format(value);
};

export const formatDate = (value?: string) => {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
};

export const formatUserName = (value?: string | OverviewUserRef) => {
  if (!value || typeof value === "string") return "Unknown";

  const fullName = `${value.firstName ?? ""} ${value.lastName ?? ""}`.trim();
  if (fullName) return fullName;
  if (value.email) return value.email;

  return "Unknown";
};

export const formatOrderNumber = (order: OverviewOrder) => {
  if (order.orderNumber) return order.orderNumber;
  const id = order.id ?? order._id;
  if (!id) return "N/A";
  return id.slice(-8).toUpperCase();
};

export const formatStatusLabel = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1);

export const getStatusBadgeClassName = (status: string) => {
  switch (status) {
    case "delivered":
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    case "shipped":
      return "border-sky-300 bg-sky-50 text-sky-700";
    case "confirmed":
      return "border-violet-300 bg-violet-50 text-violet-700";
    case "cancelled":
      return "border-rose-300 bg-rose-50 text-rose-700";
    default:
      return "border-amber-300 bg-amber-50 text-amber-700";
  }
};

export const extractErrorMessage = (error: unknown) => {
  if (!error || typeof error !== "object") {
    return "Failed to load dashboard overview data.";
  }

  const parsed = error as ApiErrorShape;
  if (parsed.response?.data?.message) return parsed.response.data.message;
  if (parsed.message) return parsed.message;

  return "Failed to load dashboard overview data.";
};
