import { Link, useParams } from "react-router-dom";
import { Mail, MapPin, Package, Star } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ArtisanLeafletMap from "@/features/users/components/ArtisanLeafletMap";
import { useGetArtisanById } from "@/features/users/api/use-get-artisan-by-id";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";

function ArtisanProfile() {
  const { t, i18n } = useTranslation();
  const { artisanId = "" } = useParams();
  const { data, isPending, isError } = useGetArtisanById(artisanId);
  const artisan = data?.data.artisan;
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  const dynamicTexts = useMemo(() => {
    if (!artisan) return [];
    const texts = [artisan.bio ?? "", artisan.specialty ?? "", artisan.location ?? ""];
    artisan.recentProducts.forEach((product) => {
      texts.push(product.name ?? "");
    });
    return texts;
  }, [artisan]);

  const { t: translateDynamic } = useBatchTranslation(
    dynamicTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {t("artisansPage.loading")}
          </CardContent>
        </Card>
      </main>
    );
  }

  if (isError || !artisan) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <Card className="rounded-2xl border-border/70">
          <CardContent className="space-y-4 py-10">
            <p className="text-sm text-muted-foreground">{t("artisansPage.noResults")}</p>
            <Button asChild>
              <Link to="/artisans">{t("artisanProfile.backToArtisans")}</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const displayName = `${artisan.firstName} ${artisan.lastName}`.trim();
  const initials =
    `${artisan.firstName?.[0] ?? ""}${artisan.lastName?.[0] ?? ""}`.toUpperCase() || "A";
  const mappedLocation = artisan.locationCoordinates;

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/artisans" className="hover:text-foreground">
          {t("artisanProfile.backToArtisans")}
        </Link>
        <span>/</span>
        <span>{displayName}</span>
      </div>

      <Card className="rounded-3xl border-border/70 bg-card/70">
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className={`flex items-start gap-4 ${isRtl ? "sm:flex-row-reverse" : ""}`}>
              <Avatar className="h-20 w-20 border border-border/70">
                <AvatarImage src={artisan.profileImage} alt={displayName} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className={isRtl ? "text-right" : "text-left"}>
                <h1 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
                  {displayName}
                </h1>
                <p className="mt-1 text-muted-foreground">
                  {artisan.specialty
                    ? translateDynamic(artisan.specialty)
                    : t("artisansPage.defaultSpecialty")}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {artisan.location
                    ? translateDynamic(artisan.location)
                    : t("artisansPage.locationNotSpecified")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full border border-border/70 bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground">
                <Package className="mr-1 h-3.5 w-3.5" />
                {artisan.productCount} {t("artisansPage.products")}
              </span>
              <span className="inline-flex items-center rounded-full border border-border/70 bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground">
                <Star className="mr-1 h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {artisan.averageRating.toFixed(1)}
              </span>
              <span className="inline-flex items-center rounded-full border border-border/70 bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground">
                {artisan.totalReviews} {t("artisansPage.reviews")}
              </span>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>{t("artisanProfile.aboutArtisan")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-7 text-muted-foreground">
                  {artisan.bio
                    ? translateDynamic(artisan.bio)
                    : t("artisansPage.defaultBio")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    {t("artisanProfile.verifiedArtisan")}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground">
                    {t("artisanProfile.memberSince")}{" "}
                    {artisan.createdAt
                      ? new Date(artisan.createdAt).toLocaleDateString(
                          i18n.resolvedLanguage || i18n.language || "en",
                          { year: "numeric", month: "short" },
                        )
                      : "-"}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>{t("artisanProfile.quickActions")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full">
                  <Link to={`/artisans/${artisan._id}`}>
                    <Package className="h-4 w-4" />
                    {t("artisansPage.viewProducts")}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <a href={`mailto:${artisan.email}`}>
                    <Mail className="h-4 w-4" />
                    {t("artisansPage.contact")}
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <CardTitle>{t("artisanProfile.locationMap")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mappedLocation ? (
                <ArtisanLeafletMap
                  lat={mappedLocation.lat}
                  lng={mappedLocation.lng}
                  label={displayName}
                  loadingLabel={t("artisanProfile.loadingMap")}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("artisanProfile.locationUnavailable")}
                </p>
              )}
            </CardContent>
          </Card>

          {artisan.recentProducts.length > 0 && (
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>{t("artisanProfile.recentProducts")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {artisan.recentProducts.map((product) => (
                  <Link
                    key={product._id}
                    to={`/products/${product._id}`}
                    className="group rounded-xl border border-border/70 bg-background/70 p-3 transition hover:border-primary/40 hover:bg-background"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={translateDynamic(product.name)}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : null}
                    </div>
                    <p className="mt-2 line-clamp-1 text-sm font-medium text-foreground">
                      {translateDynamic(product.name)}
                    </p>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default ArtisanProfile;
