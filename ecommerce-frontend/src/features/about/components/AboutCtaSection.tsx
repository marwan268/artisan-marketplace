import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AboutCtaSectionProps {
  isRtl: boolean;
}

function AboutCtaSection({ isRtl }: AboutCtaSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-r from-primary/20 via-secondary/25 to-primary/10 p-7 sm:p-10">
      <div className={cn("space-y-3", isRtl ? "text-right" : "text-left")}>
        <p className="text-sm text-muted-foreground">{t("about.cta.kicker")}</p>
        <h2 className="max-w-3xl font-serif text-3xl leading-tight text-foreground sm:text-4xl">
          {t("about.cta.title")}
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
          {t("about.cta.description")}
        </p>
        <Button asChild className="rounded-full px-6">
          <a href={import.meta.env.VITE_SELLER_DASHBOARD_URL || "http://localhost:5174"}>
            {t("about.cta.button")}
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </section>
  );
}

export default AboutCtaSection;
