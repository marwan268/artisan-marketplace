import { Link } from "react-router-dom";
import { MapPin, Package, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
        <div className="grid gap-4 md:grid-cols-3">
          {artisans.map((artisan) => {
            const displayName = `${artisan.firstName} ${artisan.lastName}`.trim();
            const initials =
              `${artisan.firstName?.[0] ?? ""}${artisan.lastName?.[0] ?? ""}`.toUpperCase() ||
              "A";

            return (
              <Card
                key={artisan._id}
                className="group overflow-hidden rounded-2xl border-border/70 bg-background/80 py-0 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-24 overflow-hidden border-b border-border/60">
                  <img
                    src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80"
                    alt={displayName}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>

                <CardContent className="space-y-4 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border border-border/70">
                      <AvatarImage src={artisan.profileImage} alt={displayName} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="line-clamp-1 text-base font-semibold text-foreground [font-family:var(--font-display)]">
                        {displayName}
                      </h3>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {artisan.specialty
                          ? getText
                            ? getText(artisan.specialty)
                            : artisan.specialty
                          : t("artisansPage.defaultSpecialty")}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/70 bg-muted/40 p-2.5">
                    <div>
                      <p className="text-[11px] text-muted-foreground">
                        {t("artisansPage.products")}
                      </p>
                      <p className="text-sm font-semibold">{artisan.productCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">
                        {t("artisansPage.rating")}
                      </p>
                      <p className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {artisan.averageRating.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">
                        {t("artisansPage.reviews")}
                      </p>
                      <p className="text-sm font-semibold">{artisan.totalReviews}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <p className="inline-flex min-w-0 items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {artisan.location
                        ? getText
                          ? getText(artisan.location)
                          : artisan.location
                        : t("artisansPage.locationNotSpecified")}
                    </p>
                    <Button asChild size="sm" className="h-8 px-3">
                      <Link to={`/artisans/${artisan._id}`}>
                        <Package className="h-3.5 w-3.5" />
                        {t("artisansPage.viewProducts")}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HomeTopArtisansSection;

