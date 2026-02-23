import { ArrowRight, Store } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

function HomeBecomeSellerSection() {
  const { t } = useTranslation();
  const sellerDashboardUrl =
    import.meta.env.VITE_SELLER_DASHBOARD_URL || "http://localhost:5174";

  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-card/70 p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs text-muted-foreground">
            <Store className="h-3.5 w-3.5 text-primary" />
            {t("home.becomeSellerBadge")}
          </p>
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("home.becomeSellerTitle")}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
            {t("home.becomeSellerDesc")}
          </p>
        </div>

        <div className="md:justify-self-end">
          <Button asChild className="rounded-full px-6">
            <a href={sellerDashboardUrl}>
              {t("home.becomeSellerCta")}
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default HomeBecomeSellerSection;

