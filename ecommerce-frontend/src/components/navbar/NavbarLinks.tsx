import { useState } from "react";
import {
  ChevronDown,
  Compass,
  Globe,
  House,
  Package,
  ShoppingCart,
  Star,
  Store,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarLinksProps {
  mobile?: boolean;
  className?: string;
  onNavigate?: () => void;
}

function NavbarLinks({ mobile = false, className, onNavigate }: NavbarLinksProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const { data: categoriesResponse } = useGetCategories();
  const categories = categoriesResponse?.data?.categories ?? [];
  const categoryNames = categories.map((category) => category.name).filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    categoryNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );
  const getCategoryId = (category: { id?: string; _id?: string }) =>
    category.id ?? category._id ?? "";
  const categoryIcons = [
    Store,
    ShoppingCart,
    Package,
    Star,
    Compass,
    Globe,
    House,
  ];
  const getCategoryIcon = (index: number) =>
    categoryIcons[index % categoryIcons.length];

  const mobileLinkClassName = "text-foreground";
  const desktopBaseLinkClassName = "font-medium transition";
  const desktopInactiveClassName = "text-muted-foreground hover:text-foreground";
  const desktopActiveClassName = "text-foreground";

  const getDesktopNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
    cn(
      desktopBaseLinkClassName,
      isActive ? desktopActiveClassName : desktopInactiveClassName,
    );

  if (mobile) {
    return (
      <nav className={cn("flex flex-col gap-3", className)}>
        <NavLink className={mobileLinkClassName} to="/" onClick={onNavigate}>
          {t("nav.home")}
        </NavLink>
        <NavLink className={mobileLinkClassName} to="/products" onClick={onNavigate}>
          {t("nav.products")}
        </NavLink>
        <NavLink className={mobileLinkClassName} to="/artisans" onClick={onNavigate}>
          {t("nav.artisans")}
        </NavLink>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-start text-foreground"
          onClick={() => setMobileCategoriesOpen((prev) => !prev)}
        >
          {t("nav.categories")}
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              mobileCategoriesOpen ? "rotate-180" : "rotate-0",
            )}
          />
        </button>
        {mobileCategoriesOpen && (
          <div className="ms-2 flex flex-col gap-2 border-s border-border ps-3">
            <Link
              className="text-sm text-foreground"
              to="/products"
              onClick={onNavigate}
            >
              {t("nav.allCategories")}
            </Link>
            {categories.map((category) => (
              getCategoryId(category) ? (
                <Link
                  key={getCategoryId(category)}
                  className="text-sm text-foreground"
                  to={`/products?category=${getCategoryId(category)}`}
                  onClick={onNavigate}
                >
                  {translateDynamic(category.name)}
                </Link>
              ) : null
            ))}
          </div>
        )}
        <NavLink className={mobileLinkClassName} to="/about" onClick={onNavigate}>
          {t("nav.aboutUs")}
        </NavLink>
        <NavLink className={mobileLinkClassName} to="/contact" onClick={onNavigate}>
          {t("nav.contactUs")}
        </NavLink>
      </nav>
    );
  }

  return (
    <nav
      className={cn(
        "hidden items-center gap-7 text-sm text-muted-foreground lg:flex",
        className,
      )}
    >
      <NavLink className={getDesktopNavLinkClassName} to="/" end onClick={onNavigate}>
        {t("nav.home")}
      </NavLink>
      <NavLink className={getDesktopNavLinkClassName} to="/products" onClick={onNavigate}>
        {t("nav.products")}
      </NavLink>
      <NavLink className={getDesktopNavLinkClassName} to="/artisans" onClick={onNavigate}>
        {t("nav.artisans")}
      </NavLink>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              desktopBaseLinkClassName,
              desktopInactiveClassName,
              "inline-flex items-center gap-1",
            )}
          >
            {t("nav.categories")}
            <ChevronDown className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="bottom"
          align={isRtl ? "end" : "start"}
          sideOffset={18}
          alignOffset={isRtl ? -10 : 10}
          className={cn(
            "w-[min(92vw,760px)] p-2",
            isRtl ? "text-right" : "text-left",
          )}
        >
          <div className="grid grid-cols-3 gap-1">
            <DropdownMenuItem asChild className="rounded-md">
              <Link
                to="/products"
                onClick={onNavigate}
                className={cn(
                  "inline-flex items-center gap-2",
                  isRtl ? "flex-row-reverse" : "flex-row",
                )}
              >
                <Store className="h-4 w-4 text-primary" />
                <span>{t("nav.allCategories")}</span>
              </Link>
            </DropdownMenuItem>
            {categories.map((category, index) =>
              getCategoryId(category) ? (
                <DropdownMenuItem key={getCategoryId(category)} asChild className="rounded-md">
                  <Link
                    to={`/products?category=${getCategoryId(category)}`}
                    onClick={onNavigate}
                    className={cn(
                      "inline-flex min-w-0 items-center gap-2",
                      isRtl ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    {(() => {
                      const Icon = getCategoryIcon(index);
                      return <Icon className="h-4 w-4 shrink-0 text-primary" />;
                    })()}
                    <span className="truncate">{translateDynamic(category.name)}</span>
                  </Link>
                </DropdownMenuItem>
              ) : null,
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      <NavLink className={getDesktopNavLinkClassName} to="/about" onClick={onNavigate}>
        {t("nav.aboutUs")}
      </NavLink>
      <NavLink className={getDesktopNavLinkClassName} to="/contact" onClick={onNavigate}>
        {t("nav.contactUs")}
      </NavLink>
    </nav>
  );
}

export default NavbarLinks;
