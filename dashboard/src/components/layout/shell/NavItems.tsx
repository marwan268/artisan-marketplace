import { NavLink } from "react-router-dom";

import type { DashboardNavItem } from "@/components/layout/shell/types";
import { cn } from "@/lib/utils";

interface NavItemsProps {
  items: DashboardNavItem[];
  onItemClick?: () => void;
}

function NavItems({ items, onItemClick }: NavItemsProps) {
  return (
    <nav className="space-y-1">
      {items.map((item) => {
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
            onClick={onItemClick}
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
  );
}

export default NavItems;
