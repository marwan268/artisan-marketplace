import type { LucideIcon } from "lucide-react";

export type DashboardRole = "admin" | "artisan";

export type DashboardNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  disabled?: boolean;
  badge?: string;
};
