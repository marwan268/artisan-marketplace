import { LogOut, X } from "lucide-react";

import NavItems from "@/components/layout/shell/NavItems";
import type { DashboardNavItem } from "@/components/layout/shell/types";
import { Button } from "@/components/ui/button";

interface MobileSidebarProps {
  open: boolean;
  userName: string;
  onClose: () => void;
  onLogout: () => void;
  navItems: DashboardNavItem[];
}

function MobileSidebar({ open, userName, onClose, onLogout, navItems }: MobileSidebarProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-black/35"
        onClick={onClose}
        aria-label="Close navigation menu"
      />
      <aside className="relative h-full w-72 border-r bg-sidebar p-4 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold">Menu</p>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <NavItems items={navItems} onItemClick={onClose} />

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
  );
}

export default MobileSidebar;
