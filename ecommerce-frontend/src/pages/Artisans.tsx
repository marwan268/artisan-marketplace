import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  Mail,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGetArtisans } from "@/features/users/api/use-get-artisans";
import { Input } from "@/components/ui/input";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import type { Artisan } from "@/services/api/users";

type ArtisanSort =
  | "rating_desc"
  | "rating_asc"
  | "products_desc"
  | "reviews_desc"
  | "name_asc"
  | "newest";

const normalize = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const getDisplayName = (artisan: Artisan): string =>
  `${artisan.firstName} ${artisan.lastName}`.trim();

function Artisans() {
  const { t, i18n } = useTranslation();
  const { data: artisansResponse, isPending } = useGetArtisans();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<ArtisanSort>("rating_desc");
  const [minRating, setMinRating] = useState<string>("all");
  const artisans = artisansResponse?.data?.artisans ?? [];
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  const translationTexts = useMemo(() => {
    const texts: string[] = [];
    artisans.forEach((artisan) => {
      if (artisan.specialty) texts.push(artisan.specialty);
      if (artisan.location) texts.push(artisan.location);
      if (artisan.bio) texts.push(artisan.bio);
    });
    return texts;
  }, [artisans]);

  const { t: translateDynamic } = useBatchTranslation(
    translationTexts,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const filteredArtisans = useMemo(() => {
    const query = normalize(search);

    const bySearch = artisans.filter((artisan) => {
      if (!query) return true;

      const name = getDisplayName(artisan);
      const specialty = artisan.specialty ?? "";
      const location = artisan.location ?? "";
      const bio = artisan.bio ?? "";

      return (
        normalize(name).includes(query) ||
        normalize(artisan.email).includes(query) ||
        normalize(specialty).includes(query) ||
        normalize(location).includes(query) ||
        normalize(bio).includes(query) ||
        normalize(translateDynamic(specialty)).includes(query) ||
        normalize(translateDynamic(location)).includes(query) ||
        normalize(translateDynamic(bio)).includes(query)
      );
    });

    const minRatingValue = minRating === "all" ? 0 : Number(minRating);
    const byRating = bySearch.filter(
      (artisan) => artisan.averageRating >= minRatingValue,
    );

    const sorted = [...byRating].sort((a, b) => {
      if (sortBy === "rating_desc") return b.averageRating - a.averageRating;
      if (sortBy === "rating_asc") return a.averageRating - b.averageRating;
      if (sortBy === "products_desc") return b.productCount - a.productCount;
      if (sortBy === "reviews_desc") return b.totalReviews - a.totalReviews;
      if (sortBy === "name_asc") return getDisplayName(a).localeCompare(getDisplayName(b));

      const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bDate - aDate;
    });

    return sorted;
  }, [artisans, minRating, search, sortBy, translateDynamic]);

  const sortOptions: { value: ArtisanSort; label: string }[] = [
    { value: "rating_desc", label: t("artisansPage.sortRatingHigh") },
    { value: "rating_asc", label: t("artisansPage.sortRatingLow") },
    { value: "products_desc", label: t("artisansPage.sortProducts") },
    { value: "reviews_desc", label: t("artisansPage.sortReviews") },
    { value: "name_asc", label: t("artisansPage.sortName") },
    { value: "newest", label: t("artisansPage.sortNewest") },
  ];

  const ratingFilterOptions = [
    { value: "all", label: t("artisansPage.minRatingAll") },
    { value: "4.5", label: t("artisansPage.minRating45") },
    { value: "4", label: t("artisansPage.minRating4") },
    { value: "3", label: t("artisansPage.minRating3") },
  ];

  const activeSortLabel =
    sortOptions.find((option) => option.value === sortBy)?.label ??
    t("artisansPage.sortRatingHigh");
  const activeRatingLabel =
    ratingFilterOptions.find((option) => option.value === minRating)?.label ??
    t("artisansPage.minRatingAll");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-4xl">
          {t("artisansPage.title")}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
          {t("artisansPage.subtitle")}
        </p>
      </div>

      <Card className="mb-6 overflow-hidden rounded-2xl border-border/70 bg-card/60">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              {t("artisansPage.filters")}
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>{filteredArtisans.length}</span>
              <span>/</span>
              <span>{artisans.length}</span>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1.4fr_220px_190px_auto]">
            <div className="relative">
              <Search
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground ${isRtl ? "right-3" : "left-3"}`}
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("artisansPage.searchPlaceholder")}
                className={`h-11 rounded-full border-border/70 bg-background/80 ${isRtl ? "pr-10 pl-10" : "pl-10 pr-10"}`}
              />
              {search.trim().length > 0 && (
                <button
                  type="button"
                  aria-label={t("artisansPage.reset")}
                  onClick={() => setSearch("")}
                  className={`absolute top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground ${isRtl ? "left-2" : "right-2"}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full justify-between rounded-full border-border/70 bg-background/80 px-4"
                >
                  <span className="truncate text-sm">{activeSortLabel}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) => setSortBy(value as ArtisanSort)}
                >
                  {sortOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full justify-between rounded-full border-border/70 bg-background/80 px-4"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 truncate text-sm">
                    <Star className="h-3.5 w-3.5 text-amber-500" />
                    {activeRatingLabel}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuRadioGroup value={minRating} onValueChange={setMinRating}>
                  {ratingFilterOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full"
              onClick={() => {
                setSearch("");
                setSortBy("rating_desc");
                setMinRating("all");
              }}
            >
              {t("artisansPage.reset")}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {ratingFilterOptions.map((option) => {
              const active = minRating === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  className="h-8 rounded-full"
                  onClick={() => setMinRating(option.value)}
                >
                  <Star className={`h-3.5 w-3.5 ${active ? "fill-current" : ""}`} />
                  {option.label}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {isPending && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {t("artisansPage.loading")}
          </CardContent>
        </Card>
      )}

      {!isPending && filteredArtisans.length === 0 && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            {search.trim().length > 0 || minRating !== "all"
              ? t("artisansPage.noResults")
              : t("artisansPage.noArtisans")}
          </CardContent>
        </Card>
      )}

      {!isPending && filteredArtisans.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArtisans.map((artisan) => {
            const initials =
              `${artisan.firstName[0] ?? ""}${artisan.lastName[0] ?? ""}`.toUpperCase() ||
              "A";
            const displayName = getDisplayName(artisan);

            return (
              <Card
                key={artisan._id}
                className="rounded-2xl border-border/70 bg-card/70 py-0 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12 border border-border/70">
                      <AvatarImage src={artisan.profileImage} alt={displayName} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h2 className="line-clamp-1 text-lg font-semibold text-foreground [font-family:var(--font-display)]">
                        {displayName}
                      </h2>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {artisan.specialty
                          ? translateDynamic(artisan.specialty)
                          : t("artisansPage.defaultSpecialty")}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {artisan.location
                          ? translateDynamic(artisan.location)
                          : t("artisansPage.locationNotSpecified")}
                      </p>
                    </div>
                  </div>

                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {artisan.bio
                      ? translateDynamic(artisan.bio)
                      : t("artisansPage.defaultBio")}
                  </p>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/70 bg-background/70 p-3">
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t("artisansPage.products")}</p>
                      <p className="text-sm font-semibold">{artisan.productCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t("artisansPage.rating")}</p>
                      <p className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {artisan.averageRating.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t("artisansPage.reviews")}</p>
                      <p className="text-sm font-semibold">{artisan.totalReviews}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button asChild variant="secondary" className="flex-1">
                      <Link to={`/artisans/profile/${artisan._id}`}>
                        {t("artisansPage.viewProfile")}
                      </Link>
                    </Button>
                    <Button asChild className="flex-1">
                      <Link to={`/artisans/${artisan._id}`}>
                        <Package className="h-4 w-4" />
                        {t("artisansPage.viewProducts")}
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1">
                      <a href={`mailto:${artisan.email}`}>
                        <Mail className="h-4 w-4" />
                        {t("artisansPage.contact")}
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Artisans;
