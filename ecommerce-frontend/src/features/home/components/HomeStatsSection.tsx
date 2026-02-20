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

  return (
    <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
          {t("home.marketplaceAtGlance")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("home.marketplaceAtGlanceDesc")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
          <CardContent className="p-4">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
              <Boxes className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">{t("home.productsLive")}</p>
            <CountingNumber
              value={productsCount}
              className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
            />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
          <CardContent className="p-4">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
              <Users className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">{t("home.activeArtisans")}</p>
            <CountingNumber
              value={artisansCount}
              className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
            />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
          <CardContent className="p-4">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">{t("home.categories")}</p>
            <CountingNumber
              value={categoriesCount}
              className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
            />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-background/80 py-0 shadow-none">
          <CardContent className="p-4">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
              <Clock3 className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">{t("home.supportResponse")}</p>
            <CountingNumber
              value={24}
              prefix="< "
              suffix="h"
              className="mt-1 block text-4xl font-semibold tracking-tight text-foreground [font-family:var(--font-display)]"
            />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default HomeStatsSection;
