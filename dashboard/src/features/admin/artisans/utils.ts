import type { ArtisanVerificationStatus } from "@/services/api/artisans";

export const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const statusClasses: Record<ArtisanVerificationStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  approved: "border-emerald-300 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-300 bg-rose-50 text-rose-700",
};

export const normalizeStatusLabel = (status: ArtisanVerificationStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);
