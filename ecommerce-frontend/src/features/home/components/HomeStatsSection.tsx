import { Boxes, Clock3, Grid3X3, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { CountingNumber } from "@/components/ui/counting-number";

interface HomeStatsSectionProps {
  productsCount: number;
  artisansCount: number;
  categoriesCount: number;
}

function HomeStatsSection({
  productsCount,
  artisansCount,
  categoriesCount,
}: HomeStatsSectionProps) {
  const { t } = useTranslation();
  const statsCards = [
    {
      key: "products",
      icon: Boxes,
      label: t("home.productsLive"),
      value: productsCount,
      image:
        "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80",
    },
    {
      key: "artisans",
      icon: Users,
      label: t("home.activeArtisans"),
      value: artisansCount,
      image:
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    },
    {
      key: "categories",
      icon: Grid3X3,
      label: t("home.categories"),
      value: categoriesCount,
      image:
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    },
    {
      key: "support",
      icon: Clock3,
      label: t("home.supportResponse"),
      value: 24,
      prefix: "< ",
      suffix: "h",
      image:
        "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
    },
  ];

  return (
    <section className="space-y-6 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-background/70 p-5 sm:p-6">
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("home.marketplaceAtGlance")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {t("home.marketplaceAtGlanceDesc")}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            {t("home.productsLive")} • {t("home.activeArtisans")} • {t("home.categories")}
          </p>
        </div>
        <div className="relative h-40 overflow-hidden rounded-2xl border border-border/60 sm:h-48 lg:h-full">
          <img
            src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80"
            alt="Marketplace overview"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent" />
          <p className="absolute bottom-3 left-3 text-xs font-medium text-white/95 sm:text-sm">
            {t("home.featuredArrivals")}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((item) => (
          <Card
            key={item.key}
            className="group overflow-hidden rounded-2xl border-border/70 bg-background/80 py-0 shadow-none transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative h-20 overflow-hidden border-b border-border/60">
              <img
                src={item.image}
                alt={item.label}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
            </div>
            <CardContent className="p-4">
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground">
                <item.icon className="h-4 w-4" />
              </div>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <CountingNumber
                value={item.value}
                prefix={item.prefix}
                suffix={item.suffix}
                className="mt-1 block text-3xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default HomeStatsSection;
