import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useGetArtisans } from "@/features/users/api/use-get-artisans";
import ArtisansGrid from "@/features/users/components/ArtisansGrid";
import ArtisansFilters from "@/features/users/components/ArtisansFilters";
import ArtisansPageHeader from "@/features/users/components/ArtisansPageHeader";
import ArtisansStateCard from "@/features/users/components/ArtisansStateCard";
import useArtisansFilters from "@/features/users/hooks/use-artisans-filters";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";

function Artisans() {
  const { i18n } = useTranslation();
  const { data: artisansResponse, isPending } = useGetArtisans();
  const artisans = artisansResponse?.data?.artisans ?? [];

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
  const {
    isRtl,
    search,
    setSearch,
    sortBy,
    setSortBy,
    minRating,
    setMinRating,
    isFiltersOpen,
    setIsFiltersOpen,
    filteredArtisans,
    sortOptions,
    ratingFilterOptions,
    activeSortLabel,
    activeRatingLabel,
    resetFilters,
  } = useArtisansFilters({
    artisans,
    translateDynamic,
  });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <ArtisansPageHeader />

      <ArtisansFilters
        isRtl={isRtl}
        isFiltersOpen={isFiltersOpen}
        setIsFiltersOpen={setIsFiltersOpen}
        search={search}
        setSearch={setSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        minRating={minRating}
        setMinRating={setMinRating}
        filteredCount={filteredArtisans.length}
        totalCount={artisans.length}
        sortOptions={sortOptions}
        ratingFilterOptions={ratingFilterOptions}
        activeSortLabel={activeSortLabel}
        activeRatingLabel={activeRatingLabel}
        onReset={resetFilters}
      />

      {isPending && (
        <ArtisansStateCard type="loading" hasFilters={false} />
      )}

      {!isPending && filteredArtisans.length === 0 && (
        <ArtisansStateCard
          type="empty"
          hasFilters={search.trim().length > 0 || minRating !== "all"}
        />
      )}

      {!isPending && filteredArtisans.length > 0 && (
        <ArtisansGrid
          artisans={filteredArtisans}
          translateDynamic={translateDynamic}
        />
      )}
    </main>
  );
}

export default Artisans;
