import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, User, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useArtisan } from "@/context/ArtisanContext";
import { cn } from "@/lib/utils";

export function ProfileDropdown() {
  const { artisan } = useArtisan();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const initials = `${artisan.prenom[0] || ""}${artisan.nom[0] || ""}`.toUpperCase();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="ghost"
        className="gap-2 px-2 hover:bg-accent"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Menu profil"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
          {initials}
        </div>
        <div className="hidden text-left sm:block">
          <p className="text-sm font-medium truncate max-w-[120px]">
            {artisan.prenom} {artisan.nom}
          </p>
          <p className="text-xs text-muted-foreground truncate max-w-[120px]">
            Artisan
          </p>
        </div>
        <ChevronDown
          className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
        />
      </Button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 min-w-[200px] rounded-lg border bg-popover py-1 shadow-lg z-50"
          role="menu"
        >
          <div className="px-3 py-2 border-b border-border">
            <p className="font-medium text-sm truncate">
              {artisan.prenom} {artisan.nom}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {artisan.email}
            </p>
          </div>
          <Link
            to="/profil"
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
            onClick={() => setOpen(false)}
            role="menuitem"
          >
            <User className="size-4" />
            Modifier le profil
          </Link>
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={() => setOpen(false)}
            role="menuitem"
          >
            <LogOut className="size-4" />
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}
