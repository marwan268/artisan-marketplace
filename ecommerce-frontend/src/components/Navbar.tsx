import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingCart,
  Settings,
  UserCircle2,
  Package,
  Heart,
  Star,
  LogOut,
} from "lucide-react";
import AuthDialog from "@/components/auth/AuthDialog";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const fullName = currentUser
    ? `${currentUser.firstName} ${currentUser.lastName}`
    : "";
  const fallbackInitials = currentUser
    ? `${currentUser.firstName[0] || ""}${currentUser.lastName[0] || ""}`.toUpperCase()
    : "U";

  const handleSignOut = () => {
    localStorage.removeItem("token");
    queryClient.setQueryData(["auth", "current-user"], null);
    queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    toast.success("You have been signed out.");
    navigate("/");
    closeMobileMenu();
  };

  return (
    <header className="border-b border-zinc-200 bg-zinc-100">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3 md:gap-6">
          <Link
            to="/"
            className="flex items-center gap-3 text-zinc-900"
            onClick={closeMobileMenu}
          >
            <span className="text-3xl font-semibold tracking-tight">
              ARTISAN-MA
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 text-sm text-zinc-700 md:flex">
          <Link className="transition hover:text-zinc-950" to="/">
            Home
          </Link>
          <Link className="transition hover:text-zinc-950" to="/about">
            About
          </Link>
          <a className="transition hover:text-zinc-950" href="#">
            Shop
          </a>
          <a className="transition hover:text-zinc-950" href="#">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 md:flex">
            {!currentUser && (
              <AuthDialog buttonClassName="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              className="relative rounded-md p-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-900"
              aria-label="Open cart"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1 text-xs font-semibold text-zinc-100">
                2
              </span>
            </button>

            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="hidden items-center gap-3 rounded-md border border-zinc-200 bg-white px-2 py-1 text-left transition hover:bg-zinc-50 md:flex"
                    aria-label="Open user menu"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={currentUser.profileImage} alt={fullName} />
                      <AvatarFallback>{fallbackInitials}</AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <p className="text-sm font-semibold text-zinc-900">{fullName}</p>
                      <p className="text-xs text-zinc-500">{currentUser.email}</p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold">{fullName}</p>
                    <p className="text-xs font-normal text-zinc-500">
                      {currentUser.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/accounts" className="flex items-center gap-2">
                      <UserCircle2 className="h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/orders" className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/favorites" className="flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Favorites Products
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/reviews" className="flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Reviews
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings" className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2 text-red-600 focus:text-red-600"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <button
              className="rounded-md p-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-900 md:hidden"
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <X className="h-7 w-7" />
              ) : (
                <Menu className="h-7 w-7" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-zinc-50 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link className="text-zinc-800" to="/" onClick={closeMobileMenu}>
              Home
            </Link>
            <Link
              className="text-zinc-800"
              to="/about"
              onClick={closeMobileMenu}
            >
              About
            </Link>
            <a className="text-zinc-800" href="#" onClick={closeMobileMenu}>
              Shop
            </a>
            <a className="text-zinc-800" href="#" onClick={closeMobileMenu}>
              Contact
            </a>
          </div>

          <div className="mt-4">
            {!currentUser ? (
              <AuthDialog buttonClassName="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
            ) : (
              <div className="rounded-md border border-zinc-200 bg-white p-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={currentUser.profileImage} alt={fullName} />
                    <AvatarFallback>{fallbackInitials}</AvatarFallback>
                  </Avatar>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-zinc-900">{fullName}</p>
                    <p className="text-xs text-zinc-500">{currentUser.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-2 text-sm">
                  <Link
                    to="/accounts"
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 underline underline-offset-2"
                    onClick={closeMobileMenu}
                  >
                    <UserCircle2 className="h-4 w-4" />
                    Account
                  </Link>
                  <Link
                    to="/orders"
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 underline underline-offset-2"
                    onClick={closeMobileMenu}
                  >
                    <Package className="h-4 w-4" />
                    Orders
                  </Link>
                  <Link
                    to="/favorites"
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 underline underline-offset-2"
                    onClick={closeMobileMenu}
                  >
                    <Heart className="h-4 w-4" />
                    Favorites Products
                  </Link>
                  <Link
                    to="/reviews"
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 underline underline-offset-2"
                    onClick={closeMobileMenu}
                  >
                    <Star className="h-4 w-4" />
                    Reviews
                  </Link>
                  <Link
                    to="/settings"
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 underline underline-offset-2"
                    onClick={closeMobileMenu}
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 font-medium text-red-600 underline underline-offset-2"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
