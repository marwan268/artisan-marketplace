import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ArtisanCard from "@/features/users/components/ArtisanCard";
import type { Artisan } from "@/services/api/users";

interface HomeTopArtisansSectionProps {
  artisans: Artisan[];
  isPending: boolean;
  getText?: (value: string) => string;
}

function HomeTopArtisansSection({
  artisans,
  isPending,
  getText,
}: HomeTopArtisansSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("artisansPage.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("artisansPage.subtitle")}
          </p>
        </div>

        <Button asChild variant="outline" className="rounded-full">
          <Link to="/artisans">{t("home.meetArtisans")}</Link>
        </Button>
      </div>

      {isPending && (
        <Card className="rounded-2xl border-border/70 bg-background/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {t("artisansPage.loading")}
          </CardContent>
        </Card>
      )}

      {!isPending && artisans.length === 0 && (
        <Card className="rounded-2xl border-border/70 bg-background/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {t("artisansPage.noArtisans")}
          </CardContent>
        </Card>
      )}

      {!isPending && artisans.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((artisan) => (
            <ArtisanCard
              key={artisan._id}
              artisan={artisan}
              translateDynamic={getText ?? ((value) => value)}
              showContact={false}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default HomeTopArtisansSection;
