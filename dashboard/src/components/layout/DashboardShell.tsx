import { useMemo, useState, type ReactNode } from "react";

import DesktopSidebar from "@/components/layout/shell/DesktopSidebar";
import MobileSidebar from "@/components/layout/shell/MobileSidebar";
import { adminDefaultNav, artisanDefaultNav } from "@/components/layout/shell/nav-config";
import TopBar from "@/components/layout/shell/TopBar";
import type { DashboardNavItem, DashboardRole } from "@/components/layout/shell/types";

type DashboardShellProps = {
  role: DashboardRole;
  userName: string;
  onLogout: () => void;
  children: ReactNode;
  title?: string;
  subtitle?: string;
  navItems?: DashboardNavItem[];
};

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
      <DesktopSidebar role={role} userName={userName} onLogout={onLogout} navItems={resolvedNavItems} />
      <MobileSidebar
        open={mobileNavOpen}
        userName={userName}
        onClose={() => setMobileNavOpen(false)}
        onLogout={onLogout}
        navItems={resolvedNavItems}
      />

      <div className="lg:pl-72">
        <TopBar
          title={resolvedTitle}
          subtitle={resolvedSubtitle}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl p-3 sm:p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default DashboardShell;
export type { DashboardNavItem, DashboardRole };
