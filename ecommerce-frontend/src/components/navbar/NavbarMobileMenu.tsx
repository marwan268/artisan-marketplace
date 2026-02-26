import {
  Bell,
  Heart,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Star,
  UserCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import AuthDialog from "@/components/auth/AuthDialog";
import NavbarLinks from "@/components/navbar/NavbarLinks";
import LanguageSwitcher from "@/components/navbar/LanguageSwitcher";
import CurrencySwitcher from "@/components/navbar/CurrencySwitcher";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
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
  showBecomeSeller: boolean;
  onClose: () => void;
  onBecomeSeller: () => void;
  onSignOut: () => void;
}

function NavbarMobileMenu({
  isOpen,
  currentUser,
  fullName,
  fallbackInitials,
  showBecomeSeller,
  onClose,
  onBecomeSeller,
  onSignOut,
}: NavbarMobileMenuProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  return (
    <Drawer open={isOpen} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DrawerContent className="lg:hidden">
        <DrawerHeader className="pb-0">
          <DrawerTitle className={isRtl ? "text-right" : "text-left"}>
            {t("nav.menu")}
          </DrawerTitle>
          <DrawerDescription className={isRtl ? "text-right" : "text-left"}>
            {t("nav.menuDescription")}
          </DrawerDescription>
        </DrawerHeader>

        <div
          className={`space-y-4 overflow-y-auto px-4 pb-6 pt-2 ${
            isRtl ? "text-right" : "text-left"
          }`}
        >
          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <div className={`flex items-center justify-between gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
              <LanguageSwitcher />
              <CurrencySwitcher />
              <AnimatedThemeToggler className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-accent" />
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <NavbarLinks mobile onNavigate={onClose} />
          </div>

          {showBecomeSeller && (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <button
                type="button"
                className="inline-flex w-full items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent"
                onClick={onBecomeSeller}
              >
                {t("nav.becomeSeller")}
              </button>
            </div>
          )}

          {!currentUser ? (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <AuthDialog buttonClassName="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
            </div>
          ) : (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <div
                className={`mb-4 flex items-center gap-3 ${
                  isRtl ? "flex-row-reverse" : ""
                }`}
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={currentUser.profileImage} alt={fullName} />
                  <AvatarFallback>{fallbackInitials}</AvatarFallback>
                </Avatar>
                <div className={`leading-tight ${isRtl ? "text-right" : "text-left"}`}>
                  <p className="text-sm font-semibold text-foreground">{fullName}</p>
                  <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-sm">
              <Link
                to="/accounts"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <UserCircle2 className="h-4 w-4" />
                {t("nav.account")}
              </Link>
              <Link
                to="/orders"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <Package className="h-4 w-4" />
                {t("nav.orders")}
              </Link>
              <Link
                to="/cart"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <ShoppingCart className="h-4 w-4" />
                {t("nav.cart")}
              </Link>
              <Link
                to="/notifications"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <Bell className="h-4 w-4" />
                {t("nav.notifications")}
              </Link>
              <Link
                to="/favorites"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <Heart className="h-4 w-4" />
                {t("nav.favoritesProducts")}
              </Link>
              <Link
                to="/reviews"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <Star className="h-4 w-4" />
                {t("nav.reviews")}
              </Link>
              <Link
                to="/settings"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-foreground transition hover:bg-accent ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onClose}
              >
                <Settings className="h-4 w-4" />
                {t("nav.settings")}
              </Link>
              <button
                type="button"
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400 ${isRtl ? "flex-row-reverse justify-end" : ""}`}
                onClick={onSignOut}
              >
                <LogOut className="h-4 w-4" />
                {t("nav.signOut")}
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
