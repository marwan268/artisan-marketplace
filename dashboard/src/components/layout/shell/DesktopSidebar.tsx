import { LogOut, Store } from "lucide-react";
import { Link } from "react-router-dom";

import NavItems from "@/components/layout/shell/NavItems";
import type { DashboardNavItem, DashboardRole } from "@/components/layout/shell/types";
import { Button } from "@/components/ui/button";

interface DesktopSidebarProps {
  role: DashboardRole;
  userName: string;
  onLogout: () => void;
  navItems: DashboardNavItem[];
}

function DesktopSidebar({ role, userName, onLogout, navItems }: DesktopSidebarProps) {
  return (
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

        <div className="mt-6">
          <NavItems items={navItems} />
        </div>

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
  );
}

export default DesktopSidebar;
