import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

import { useGetCategories } from "@/features/categories/api/use-get-categories";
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
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const { data: categoriesResponse } = useGetCategories();
  const categories = categoriesResponse?.data?.categories ?? [];
  const getCategoryId = (category: { id?: string; _id?: string }) =>
    category.id ?? category._id ?? "";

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
          Home
        </NavLink>
        <NavLink className={mobileLinkClassName} to="/products" onClick={onNavigate}>
          Products
        </NavLink>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-left text-foreground"
          onClick={() => setMobileCategoriesOpen((prev) => !prev)}
        >
          Categories
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              mobileCategoriesOpen ? "rotate-180" : "rotate-0",
            )}
          />
        </button>
        {mobileCategoriesOpen && (
          <div className="ml-2 flex flex-col gap-2 border-l border-border pl-3">
            <Link
              className="text-sm text-foreground"
              to="/products"
              onClick={onNavigate}
            >
              All Categories
            </Link>
            {categories.map((category) => (
              getCategoryId(category) ? (
                <Link
                  key={getCategoryId(category)}
                  className="text-sm text-foreground"
                  to={`/products?category=${getCategoryId(category)}`}
                  onClick={onNavigate}
                >
                  {category.name}
                </Link>
              ) : null
            ))}
          </div>
        )}
        <NavLink className={mobileLinkClassName} to="/about" onClick={onNavigate}>
          About Us
        </NavLink>
        <NavLink className={mobileLinkClassName} to="/contact" onClick={onNavigate}>
          Contact Us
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
        Home
      </NavLink>
      <NavLink className={getDesktopNavLinkClassName} to="/products" onClick={onNavigate}>
        Products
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
            Categories
            <ChevronDown className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="max-h-80 w-56 overflow-y-auto">
          <DropdownMenuItem asChild>
            <Link to="/products" onClick={onNavigate}>
              All Categories
            </Link>
          </DropdownMenuItem>
          {categories.map((category) => (
            getCategoryId(category) ? (
              <DropdownMenuItem key={getCategoryId(category)} asChild>
                <Link to={`/products?category=${getCategoryId(category)}`} onClick={onNavigate}>
                  {category.name}
                </Link>
              </DropdownMenuItem>
            ) : null
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <NavLink className={getDesktopNavLinkClassName} to="/about" onClick={onNavigate}>
        About Us
      </NavLink>
      <NavLink className={getDesktopNavLinkClassName} to="/contact" onClick={onNavigate}>
        Contact Us
      </NavLink>
    </nav>
  );
}

export default NavbarLinks;
