import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingCart } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/produits", label: "Produits", icon: Package },
  { to: "/commandes", label: "Commandes", icon: ShoppingCart },
];

export function Sidebar() {
  return (
    <aside
      className="flex flex-col w-full md:w-64 md:min-h-svh bg-[var(--artisan-sidebar)] border-r border-border"
      aria-label="Navigation principale"
    >
      <div className="p-6">
        <h2 className="text-lg font-bold text-foreground">
          Espace Artisan
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Gestion de boutique
        </p>
      </div>

      <nav
        className="flex-1 px-4 space-y-1"
        aria-label="Menu de navigation"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                isActive
                  ? "bg-[var(--artisan-sidebar-active)] text-white"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground"
              )
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
