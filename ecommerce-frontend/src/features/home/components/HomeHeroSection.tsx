import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Hammer, Leaf, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

function HomeHeroSection() {
  const { t } = useTranslation();
  const heroImages = [
    "https://images.unsplash.com/photo-1464699908537-0954e50791ee?auto=format&fit=crop&w=2000&q=80",
    "https://images.unsplash.com/photo-1456086272160-b28b0645b729?auto=format&fit=crop&w=2000&q=80",
    "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=2000&q=80",
    "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&w=2000&q=80",
  ];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [heroImages.length]);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-stone-900 p-6 shadow-sm sm:p-8 lg:p-10">
      <div dir="ltr" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-700 ease-out"
          style={{
            width: `${heroImages.length * 100}%`,
            transform: `translateX(-${(activeImageIndex * 100) / heroImages.length}%)`,
          }}
        >
          {heroImages.map((imageSrc, index) => (
            <img
              key={imageSrc}
              src={imageSrc}
              alt={`${t("home.heroImageAlt")} ${index + 1}`}
              className="h-full shrink-0 object-cover object-center opacity-75"
              style={{ width: `${100 / heroImages.length}%` }}
            />
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-stone-900/75 via-amber-950/50 to-stone-700/40" />

      <div className="relative animate-in fade-in-0 slide-in-from-bottom-2 duration-700">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          <Hammer className="h-3.5 w-3.5 text-amber-300" />
          {t("home.heroBadge")}
        </p>

        <h1 className="mt-4 text-3xl font-semibold leading-tight text-white [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
          {t("home.heroTitle")}
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-100 sm:text-base">
          {t("home.heroDescription")}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="rounded-full px-7">
            <Link to="/products">
              {t("home.startShopping")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full px-7">
            <Link to="/artisans">{t("home.meetArtisans")}</Link>
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-stone-100">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
            <BadgeCheck className="h-4 w-4 text-amber-300" />
            {t("home.verifiedSellers")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
            <Truck className="h-4 w-4 text-amber-300" />
            {t("home.secureDelivery")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1">
            <Leaf className="h-4 w-4 text-amber-300" />
            {t("home.sustainableCraft")}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2">
          {heroImages.map((_, index) => (
            <span
              key={`hero-dot-${index}`}
              className={`h-1.5 rounded-full transition-all ${
                index === activeImageIndex ? "w-7 bg-white" : "w-3 bg-white/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeHeroSection;
