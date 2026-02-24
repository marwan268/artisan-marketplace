import { ArrowRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AboutHeroSectionProps {
  isRtl: boolean;
}

function AboutHeroSection({ isRtl }: AboutHeroSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/70 shadow-sm">
      <img
        src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1920&q=80"
        alt={t("about.hero.teamAlt")}
        className="h-[540px] w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

      <div
        className={cn(
          "absolute inset-0 flex flex-col justify-between p-6 sm:p-8 lg:p-10",
          isRtl ? "items-end text-right" : "items-start text-left",
        )}
      >
        <div className="space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs text-white/90 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {t("about.hero.badge")}
          </p>

          <h1 className="max-w-3xl font-serif text-4xl leading-[1.1] text-white sm:text-5xl lg:text-6xl">
            {t("about.hero.title")}
          </h1>

          <p className="max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            {t("about.hero.description")}
          </p>
        </div>

        <div
          className={cn(
            "w-full max-w-2xl rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md",
            isRtl ? "text-right" : "text-left",
          )}
        >
          <p className="text-sm text-white/90">{t("about.hero.supportText")}</p>
          <div className={cn("mt-3 flex flex-wrap gap-2", isRtl && "flex-row-reverse")}>
            <Button asChild className="rounded-full bg-white text-zinc-900 hover:bg-white/90">
              <Link to="/products">
                {t("about.hero.exploreProducts")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white"
            >
              <Link to="/artisans">{t("about.hero.meetArtisans")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutHeroSection;
