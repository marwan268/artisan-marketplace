import { Bell, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TopBarProps {
  title: string;
  subtitle: string;
  onOpenMobileNav: () => void;
}

function TopBar({ title, subtitle, onOpenMobileNav }: TopBarProps) {
  return (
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
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Input type="search" placeholder="Search dashboard" className="hidden w-52 bg-background sm:block" />
          <Button type="button" variant="outline" size="sm" className="hidden sm:flex">
            <Bell className="h-4 w-4" />
            Alerts
          </Button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
