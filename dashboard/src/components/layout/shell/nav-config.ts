import {
  LayoutDashboard,
  MessageSquareText,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  UserRoundCog,
  Users,
} from "lucide-react";

import type { DashboardNavItem } from "@/components/layout/shell/types";

export const adminDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Products", to: "/dashboard/products", icon: Package },
  {
    label: "Orders",
    to: "/dashboard/orders",
    icon: ShoppingCart,
    disabled: true,
    badge: "Soon",
  },
  { label: "Reviews", to: "/dashboard/reviews", icon: MessageSquareText },
  { label: "Users", to: "/dashboard/users", icon: UserRoundCog },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingCart },
  { label: "Artisans", to: "/dashboard/artisans", icon: Users },
  { label: "Categories", to: "/dashboard/categories", icon: Tags },
  {
    label: "Settings",
    to: "/dashboard/settings",
    icon: Settings,
    disabled: true,
    badge: "Soon",
  },
];

export const artisanDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "My products", to: "/dashboard/products", icon: Package },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingCart },
  {
    label: "Storefront",
    to: "/dashboard/storefront",
    icon: Store,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Settings",
    to: "/dashboard/settings",
    icon: Settings,
    disabled: true,
    badge: "Soon",
  },
];
