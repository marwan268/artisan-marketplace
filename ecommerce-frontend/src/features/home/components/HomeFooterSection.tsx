import { Globe, Instagram, Mail, MapPin, Moon, Phone, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function HomeFooterSection() {
  const { t } = useTranslation();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const currentTheme = theme || "system";
  const sellerDashboardUrl =
    import.meta.env.VITE_SELLER_DASHBOARD_URL || "http://localhost:5174";

  return (
    <footer className="overflow-hidden rounded-3xl border border-border/70 bg-card/70 text-foreground backdrop-blur">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.9fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="text-2xl font-semibold tracking-tight [font-family:var(--font-display)] sm:text-3xl">
            Artisan Marketplace
          </p>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground/95">
            {t("home.footerDesc")}
          </p>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-sm text-foreground transition hover:bg-accent"
          >
            <Instagram className="h-4 w-4" />
            {t("home.followUs")}
          </a>
          <Button asChild variant="outline" className="rounded-full">
            <a href={sellerDashboardUrl}>{t("home.becomeSellerCta")}</a>
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/90">
            {t("home.explore")}
          </h3>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link
              to="/products"
              className="text-muted-foreground hover:text-foreground"
            >
              {t("nav.products")}
            </Link>
            <Link
              to="/about"
              className="text-muted-foreground hover:text-foreground"
            >
              {t("nav.aboutUs")}
            </Link>
            <Link
              to="/contact"
              className="text-muted-foreground hover:text-foreground"
            >
              {t("nav.contactUs")}
            </Link>
            <Link
              to="/cart"
              className="text-muted-foreground hover:text-foreground"
            >
              {t("nav.cart")}
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/90">
            {t("home.contact")}
          </h3>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground flex flex-col">
            <p className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4" />
              assala.marketplace@gmail.com
            </p>
            <p className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4" />
              0682124453
            </p>
            <p className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {t("home.addressLine")}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-foreground/90">
            <Globe className="h-4 w-4" />
            {t("settings.currentTheme")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {currentTheme === "system"
              ? `${t("settings.system")} (${resolvedTheme === "dark" ? t("settings.dark") : t("settings.light")})`
              : t(`settings.${currentTheme}`)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={currentTheme === "light" ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setTheme("light")}
            >
              <Sun className="h-4 w-4" />
              {t("settings.light")}
            </Button>
            <Button
              type="button"
              variant={currentTheme === "dark" ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setTheme("dark")}
            >
              <Moon className="h-4 w-4" />
              {t("settings.dark")}
            </Button>
            <Button
              type="button"
              variant={currentTheme === "system" ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setTheme("system")}
            >
              <Globe className="h-4 w-4" />
              {t("settings.system")}
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      <div className="flex flex-wrap items-center justify-between gap-2 p-6 text-xs text-muted-foreground sm:px-8">
        <p>
          © {new Date().getFullYear()} Artisan Marketplace.{" "}
          {t("home.rightsReserved")}
        </p>
        <div className="flex items-center gap-4">
          <Link to="/contact" className="hover:text-foreground">
            {t("home.privacy")}
          </Link>
          <Link to="/contact" className="hover:text-foreground">
            {t("home.terms")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default HomeFooterSection;
