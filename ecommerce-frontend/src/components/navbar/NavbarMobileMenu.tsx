import { Heart, LogOut, Package, Settings, ShoppingCart, Star, UserCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

import AuthDialog from "@/components/auth/AuthDialog";
import NavbarLinks from "@/components/navbar/NavbarLinks";
import LanguageSwitcher from "@/components/navbar/LanguageSwitcher";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { User } from "@/services/api/users";

interface NavbarMobileMenuProps {
  isOpen: boolean;
  currentUser?: User;
  fullName: string;
  fallbackInitials: string;
  onClose: () => void;
  onSignOut: () => void;
}

function NavbarMobileMenu({
  isOpen,
  currentUser,
  fullName,
  fallbackInitials,
  onClose,
  onSignOut,
}: NavbarMobileMenuProps) {
  return (
    <Drawer open={isOpen} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DrawerContent className="md:hidden">
        <DrawerHeader className="pb-0">
          <DrawerTitle>Menu</DrawerTitle>
          <DrawerDescription>Explore products and your account.</DrawerDescription>
        </DrawerHeader>

        <div className="space-y-4 overflow-y-auto px-4 pb-6 pt-2">
          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <LanguageSwitcher />
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <NavbarLinks mobile onNavigate={onClose} />
          </div>

          {!currentUser ? (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <AuthDialog buttonClassName="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
            </div>
          ) : (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <div className="mb-4 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={currentUser.profileImage} alt={fullName} />
                  <AvatarFallback>{fallbackInitials}</AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-foreground">{fullName}</p>
                  <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-sm">
              <Link
                to="/accounts"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <UserCircle2 className="h-4 w-4" />
                Account
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <Package className="h-4 w-4" />
                Orders
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <ShoppingCart className="h-4 w-4" />
                Cart
              </Link>
              <Link
                to="/favorites"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <Heart className="h-4 w-4" />
                Favorites Products
              </Link>
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <Star className="h-4 w-4" />
                Reviews
              </Link>
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent"
                onClick={onClose}
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                onClick={onSignOut}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
              </div>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default NavbarMobileMenu;
