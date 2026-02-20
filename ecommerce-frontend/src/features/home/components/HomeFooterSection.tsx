import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Separator } from "@/components/ui/separator";

function HomeFooterSection() {
  const { t } = useTranslation();

  return (
    <footer
      className="rounded-3xl border p-6 text-foreground sm:p-8"
      style={{
        backgroundColor: "var(--navbar-bg)",
        borderColor: "var(--navbar-border)",
      }}
    >
      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <p className="text-2xl font-semibold tracking-tight [font-family:var(--font-display)]">
            LOGO
          </p>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            {t("home.footerDesc")}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
            {t("home.explore")}
          </h3>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/products" className="text-muted-foreground hover:text-foreground">
              {t("nav.products")}
            </Link>
            <Link to="/about" className="text-muted-foreground hover:text-foreground">
              {t("nav.aboutUs")}
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-foreground">
              {t("nav.contactUs")}
            </Link>
            <Link to="/cart" className="text-muted-foreground hover:text-foreground">
              {t("nav.cart")}
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
            {t("home.contact")}
          </h3>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4" />
              support@artisanmarketplace.com
            </p>
            <p className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4" />
              +1 (555) 010-2040
            </p>
            <p className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {t("home.addressLine")}
            </p>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-foreground transition hover:bg-accent"
            >
              <Instagram className="h-4 w-4" />
              {t("home.followUs")}
            </a>
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Artisan Marketplace. {t("home.rightsReserved")}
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
