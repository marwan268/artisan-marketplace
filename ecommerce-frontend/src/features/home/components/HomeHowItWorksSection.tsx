import { Compass, PackageCheck, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function HomeHowItWorksSection() {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  const steps = [
    {
      key: "discover",
      icon: Compass,
      title: t("home.howStepDiscoverTitle"),
      description: t("home.howStepDiscoverDesc"),
    },
    {
      key: "order",
      icon: ShoppingBag,
      title: t("home.howStepOrderTitle"),
      description: t("home.howStepOrderDesc"),
    },
    {
      key: "receive",
      icon: PackageCheck,
      title: t("home.howStepReceiveTitle"),
      description: t("home.howStepReceiveDesc"),
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/70 p-5 shadow-sm sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent" />
      <div className="relative space-y-5">
        <div className={cn("max-w-2xl", isRtl ? "text-right" : "text-left")}>
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("home.howItWorksTitle")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {t("home.howItWorksDesc")}
          </p>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute top-14 right-4 left-4 hidden h-px bg-border/80 sm:block" />
          <div className="grid gap-3 sm:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.key}
                className={cn(
                  "group rounded-2xl border border-border/70 bg-background/80 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md",
                  "animate-in fade-in-0 slide-in-from-bottom-2",
                )}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div
                  className={cn(
                    "mb-3 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-2.5 py-1 text-xs text-muted-foreground",
                    isRtl ? "flex-row-reverse" : "flex-row",
                  )}
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <step.icon className="h-3.5 w-3.5 text-primary" />
                </div>

                <h3 className="text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className={cn("pt-1", isRtl ? "text-right" : "text-left")}>
          <Button asChild className="rounded-full px-6">
            <Link to="/products">{t("home.howItWorksCta")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default HomeHowItWorksSection;
