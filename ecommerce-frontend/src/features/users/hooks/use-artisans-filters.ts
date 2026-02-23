import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Artisan } from "@/services/api/users";
import type { ArtisanSort } from "@/features/users/components/ArtisansFilters";

const normalize = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

interface UseArtisansFiltersParams {
  artisans: Artisan[];
  translateDynamic: (value: string) => string;
}

function useArtisansFilters({
  artisans,
  translateDynamic,
}: UseArtisansFiltersParams) {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<ArtisanSort>("rating_desc");
  const [minRating, setMinRating] = useState<string>("all");
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  const filteredArtisans = useMemo(() => {
    const query = normalize(search);

    const bySearch = artisans.filter((artisan) => {
      if (!query) return true;

      const name = `${artisan.firstName} ${artisan.lastName}`.trim();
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

    return [...byRating].sort((a, b) => {
      if (sortBy === "rating_desc") return b.averageRating - a.averageRating;
      if (sortBy === "rating_asc") return a.averageRating - b.averageRating;
      if (sortBy === "products_desc") return b.productCount - a.productCount;
      if (sortBy === "reviews_desc") return b.totalReviews - a.totalReviews;
      if (sortBy === "name_asc")
        return `${a.firstName} ${a.lastName}`
          .trim()
          .localeCompare(`${b.firstName} ${b.lastName}`.trim());

      const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bDate - aDate;
    });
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

  const resetFilters = () => {
    setSearch("");
    setSortBy("rating_desc");
    setMinRating("all");
  };

  return {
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
  };
}

export default useArtisansFilters;
