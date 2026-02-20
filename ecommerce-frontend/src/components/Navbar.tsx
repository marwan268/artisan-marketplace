import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, ShoppingCart, X } from "lucide-react";
import AuthDialog from "@/components/auth/AuthDialog";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NavbarLinks from "@/components/navbar/NavbarLinks";
import NavbarMobileMenu from "@/components/navbar/NavbarMobileMenu";
import NavbarSearch from "@/components/navbar/NavbarSearch";
import NavbarUserMenu from "@/components/navbar/NavbarUserMenu";
import LanguageSwitcher from "@/components/navbar/LanguageSwitcher";
import { selectCartCount, useCartStore } from "@/stores/cart.store";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const cartCount = useCartStore(selectCartCount);
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user ?? undefined;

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

  useEffect(() => {
    const onScroll = () => {
      setIsShrunk(window.scrollY > 20);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4">
      <div
        className={`mx-auto flex w-full items-center justify-between transition-all duration-300 ${
          isShrunk
            ? "h-16 max-w-6xl rounded-2xl border px-4 shadow-lg backdrop-blur-xl sm:px-6"
            : "h-20 max-w-7xl rounded-none bg-transparent px-4 shadow-none sm:px-6 lg:px-10"
        }`}
        style={{
          backgroundColor: isShrunk ? "var(--navbar-bg)" : "transparent",
          borderColor: isShrunk ? "var(--navbar-border)" : "transparent",
        }}
      >
        <div className="flex items-center gap-3 md:gap-6">
          <Link
            to="/"
            className="flex items-center gap-3 text-foreground"
            onClick={closeMobileMenu}
          >
            <span className="text-2xl font-semibold tracking-tight sm:text-3xl [font-family:var(--font-display)]">
              LOGO
            </span>
          </Link>
        </div>

        <NavbarLinks />

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 md:flex">
            {!currentUser && (
              <AuthDialog buttonClassName="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>

            <NavbarSearch isNavbarShrunk={isShrunk} />

            <Link
              to="/cart"
              className="relative rounded-full p-2.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Open cart"
              onClick={closeMobileMenu}
            >
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>

            {currentUser && (
              <NavbarUserMenu
                user={currentUser}
                fullName={fullName}
                fallbackInitials={fallbackInitials}
                onSignOut={handleSignOut}
              />
            )}

            <button
              className="rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground md:hidden"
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

      <NavbarMobileMenu
        isOpen={isMobileMenuOpen}
        currentUser={currentUser}
        fullName={fullName}
        fallbackInitials={fallbackInitials}
        onClose={closeMobileMenu}
        onSignOut={handleSignOut}
      />
    </header>
  );
}

export default Navbar;
