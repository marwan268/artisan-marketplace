import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, ShoppingCart, X } from "lucide-react";
import AuthDialog from "@/components/auth/AuthDialog";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useResendVerification } from "@/features/accounts/api/use-resend-verification";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import NavbarLinks from "@/components/navbar/NavbarLinks";
import NavbarMobileMenu from "@/components/navbar/NavbarMobileMenu";
import NavbarUserMenu from "@/components/navbar/NavbarUserMenu";
import LanguageSwitcher from "@/components/navbar/LanguageSwitcher";
import NotificationsBell from "@/components/navbar/NotificationsBell";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { selectCartCount, useCartStore } from "@/stores/cart.store";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/services/api/errors";

function Navbar() {
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const cartCount = useCartStore(selectCartCount);
  const resendVerificationMutation = useResendVerification();
  const { data: currentUserResponse } = useGetCurrentUser();
  const currentUser = currentUserResponse?.data?.user ?? undefined;
  const sellerDashboardUrl =
    import.meta.env.VITE_SELLER_DASHBOARD_URL || "http://localhost:5174";
  const shouldShowBecomeSeller =
    !currentUser || currentUser.role === "user";
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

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

  const handleResendVerification = async () => {
    if (!currentUser?.email) return;

    try {
      const response = await resendVerificationMutation.mutateAsync({
        email: currentUser.email,
      });
      toast.success(response.message || t("nav.verifyEmailSent"));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "errors.verifyEmailLimitReached"));
    }
  };

  const handleBecomeSeller = () => {
    closeMobileMenu();
    window.location.href = sellerDashboardUrl;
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
            {shouldShowBecomeSeller && (
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={handleBecomeSeller}
              >
                {t("nav.becomeSeller")}
              </Button>
            )}
            {!currentUser && (
              <AuthDialog buttonClassName="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90" />
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
            <AnimatedThemeToggler
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-accent md:inline-flex"
            />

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
            {currentUser && <NotificationsBell />}

            {currentUser && (
              <NavbarUserMenu
                user={currentUser}
                fullName={fullName}
                fallbackInitials={fallbackInitials}
                onSignOut={handleSignOut}
              />
            )}

            <button
              className="rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground lg:hidden"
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

      {currentUser && !currentUser.isVerified && (
        <div className="mx-auto mt-2 w-full max-w-7xl px-1 sm:px-0">
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border border-amber-400/50 bg-amber-100/80 px-3 py-2 text-sm text-amber-900 backdrop-blur-sm dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200 ${
              isRtl ? "flex-row-reverse text-right" : "text-left"
            }`}
          >
            <p>{t("nav.verifyEmailNotice")}</p>
            <Button
              size="sm"
              variant="outline"
              className="border-amber-500/60 bg-transparent text-amber-900 hover:bg-amber-200/60 dark:text-amber-100 dark:hover:bg-amber-900/60"
              onClick={handleResendVerification}
              disabled={resendVerificationMutation.isPending}
            >
              {resendVerificationMutation.isPending
                ? t("nav.verifyEmailSending")
                : t("nav.verifyEmailButton")}
            </Button>
          </div>
        </div>
      )}

      <NavbarMobileMenu
        isOpen={isMobileMenuOpen}
        currentUser={currentUser}
        fullName={fullName}
        fallbackInitials={fallbackInitials}
        showBecomeSeller={shouldShowBecomeSeller}
        onClose={closeMobileMenu}
        onBecomeSeller={handleBecomeSeller}
        onSignOut={handleSignOut}
      />
    </header>
  );
}

export default Navbar;
