import {
  LayoutDashboard,
  MessageSquareText,
  Package,
  ShoppingCart,
  Store,
  Tags,
  UserRoundCog,
  Users,
} from "lucide-react";

import type { DashboardNavItem } from "@/components/layout/shell/types";

export const adminDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Categories", to: "/dashboard/categories", icon: Tags },
  { label: "Products", to: "/dashboard/products", icon: Package },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingCart },
  { label: "Reviews", to: "/dashboard/reviews", icon: MessageSquareText },
  { label: "Users", to: "/dashboard/users", icon: Users },
  { label: "Artisans", to: "/dashboard/artisans", icon: Users },
  { label: "Profile", to: "/dashboard/profile", icon: UserRoundCog },
];

export const artisanDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "My products", to: "/dashboard/products", icon: Package },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingCart },
  { label: "Reviews", to: "/dashboard/my-reviews", icon: MessageSquareText },
  {
    label: "Storefront",
    to: "/dashboard/storefront",
    icon: Store,
    disabled: true,
    badge: "Soon",
  },
];
