import { useMemo, useState, type ReactNode } from "react";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type DashboardRole = "admin" | "artisan";

type DashboardNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  disabled?: boolean;
  badge?: string;
};

type DashboardShellProps = {
  role: DashboardRole;
  userName: string;
  onLogout: () => void;
  children: ReactNode;
  title?: string;
  subtitle?: string;
  navItems?: DashboardNavItem[];
};

const adminDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  {
    label: "Products",
    to: "/dashboard/products",
    icon: Package,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Orders",
    to: "/dashboard/orders",
    icon: ShoppingCart,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Artisans",
    to: "/dashboard/artisans",
    icon: Users,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Categories",
    to: "/dashboard/categories",
    icon: Tags,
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

const artisanDefaultNav: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  {
    label: "Products",
    to: "/dashboard/products",
    icon: Package,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Orders",
    to: "/dashboard/orders",
    icon: ShoppingCart,
    disabled: true,
    badge: "Soon",
  },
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

function DashboardShell({
  role,
  userName,
  onLogout,
  children,
  title,
  subtitle,
  navItems,
}: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const resolvedNavItems = useMemo(
    () => navItems ?? (role === "admin" ? adminDefaultNav : artisanDefaultNav),
    [navItems, role],
  );

  const resolvedTitle =
    title ?? (role === "admin" ? "Admin Dashboard" : "Artisan Dashboard");

  const resolvedSubtitle =
    subtitle ??
    (role === "admin"
      ? "Manage products, orders, users, and marketplace operations."
      : "Manage your products, orders, and storefront performance.");

  return (
    <div className="min-h-svh bg-gradient-to-b from-background via-background to-muted/20">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-sidebar/80 px-4 py-4 backdrop-blur lg:block">
        <div className="flex h-full flex-col">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-foreground transition hover:bg-accent"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Store className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-none">Artisan Marketplace</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {role === "admin" ? "Admin Console" : "Artisan Console"}
              </p>
            </div>
          </Link>

          <nav className="mt-6 space-y-1">
            {resolvedNavItems.map((item) => {
              if (item.disabled) {
                return (
                  <div
                    key={item.label}
                    className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground/80"
                    aria-disabled="true"
                  >
                    <span className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="rounded-full border border-border/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                        {item.badge}
                      </span>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto rounded-xl border bg-card p-3">
            <p className="text-xs text-muted-foreground">Signed in as</p>
            <p className="mt-1 text-sm font-semibold text-foreground">{userName}</p>
            <Button variant="outline" className="mt-3 w-full" onClick={onLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/35"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          />
          <aside className="relative h-full w-72 border-r bg-sidebar p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold">Menu</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMobileNavOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <nav className="space-y-1">
              {resolvedNavItems.map((item) => {
                if (item.disabled) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground/80"
                      aria-disabled="true"
                    >
                      <span className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded-full border border-border/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl border bg-card p-3">
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{userName}</p>
              <Button variant="outline" className="mt-3 w-full" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 px-3 pt-3 sm:px-5 lg:px-8">
          <div
            className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 rounded-2xl border px-3 shadow-lg backdrop-blur-xl sm:px-4"
            style={{
              backgroundColor: "var(--navbar-bg)",
              borderColor: "var(--navbar-border)",
            }}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{resolvedTitle}</p>
              <p className="truncate text-xs text-muted-foreground">{resolvedSubtitle}</p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Input
                type="search"
                placeholder="Search dashboard"
                className="hidden w-52 bg-background sm:block"
              />
              <Button type="button" variant="outline" size="sm" className="hidden sm:flex">
                <Bell className="h-4 w-4" />
                Alerts
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl p-3 sm:p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default DashboardShell;
export type { DashboardNavItem, DashboardRole };
