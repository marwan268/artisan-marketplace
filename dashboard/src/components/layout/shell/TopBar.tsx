import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";

interface TopBarProps {
  title: string;
  subtitle: string;
  onOpenMobileNav: () => void;
}

function TopBar({ title, subtitle, onOpenMobileNav }: TopBarProps) {
  return (
    <header className="px-3 pt-4 sm:px-5 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-start gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-0.5 lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-foreground">{title}</h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
