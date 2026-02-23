import { Link } from "react-router-dom";
import {
  Bell,
  Heart,
  LogOut,
  Package,
  Settings,
  Star,
  UserCircle2,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import type { User } from "@/services/api/users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarUserMenuProps {
  user: User;
  fullName: string;
  fallbackInitials: string;
  onSignOut: () => void;
}

function NavbarUserMenu({
  user,
  fullName,
  fallbackInitials,
  onSignOut,
}: NavbarUserMenuProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`hidden items-center gap-3 rounded-full border border-border bg-card px-2 py-1 transition hover:bg-accent md:flex ${
            isRtl ? "flex-row-reverse text-right" : "text-left"
          }`}
          aria-label="Open user menu"
        >
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.profileImage} alt={fullName} />
            <AvatarFallback>{fallbackInitials}</AvatarFallback>
          </Avatar>
          <div
            className={`leading-tight ${isRtl ? "text-right" : "text-left"}`}
          >
            <p className="text-sm font-semibold text-foreground">{fullName}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={isRtl ? "start" : "end"}
        className={`w-64 ${isRtl ? "text-right" : "text-left"}`}
      >
        <DropdownMenuLabel className={isRtl ? "text-right" : "text-left"}>
          <p className="text-sm font-semibold">{fullName}</p>
          <p className="text-xs font-normal text-muted-foreground">
            {user.email}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to="/accounts"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <UserCircle2 className="h-4 w-4" />
            {t("nav.account")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/orders"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Package className="h-4 w-4" />
            {t("nav.orders")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/notifications"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Bell className="h-4 w-4" />
            {t("nav.notifications")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/favorites"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Heart className="h-4 w-4" />
            {t("nav.favoritesProducts")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/reviews"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Star className="h-4 w-4" />
            {t("nav.reviews")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/settings"
            className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse justify-start" : ""}`}
          >
            <Settings className="h-4 w-4" />
            {t("nav.settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={`flex items-center gap-2 text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400 ${
            isRtl ? "flex-row-reverse justify-start" : ""
          }`}
          onClick={onSignOut}
        >
          <LogOut className="h-4 w-4" />
          {t("nav.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default NavbarUserMenu;
