import {
  ChevronDown,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ArtisanSort =
  | "rating_desc"
  | "rating_asc"
  | "products_desc"
  | "reviews_desc"
  | "name_asc"
  | "newest";

interface ArtisansFiltersProps {
  isRtl: boolean;
  isFiltersOpen: boolean;
  setIsFiltersOpen: (updater: (prev: boolean) => boolean) => void;
  search: string;
  setSearch: (value: string) => void;
  sortBy: ArtisanSort;
  setSortBy: (value: ArtisanSort) => void;
  minRating: string;
  setMinRating: (value: string) => void;
  filteredCount: number;
  totalCount: number;
  sortOptions: Array<{ value: ArtisanSort; label: string }>;
  ratingFilterOptions: Array<{ value: string; label: string }>;
  activeSortLabel: string;
  activeRatingLabel: string;
  onReset: () => void;
}

function ArtisansFilters({
  isRtl,
  isFiltersOpen,
  setIsFiltersOpen,
  search,
  setSearch,
  sortBy,
  setSortBy,
  minRating,
  setMinRating,
  filteredCount,
  totalCount,
  sortOptions,
  ratingFilterOptions,
  activeSortLabel,
  activeRatingLabel,
  onReset,
}: ArtisansFiltersProps) {
  const { t } = useTranslation();

  return (
    // <Card className="mb-6 rounded-3xl border-border/70 bg-card/70 shadow-sm backdrop-blur">
    //   <CardContent className="p-4 sm:p-5">
    //     <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
    <div className="mb-6 rounded-3xl border border-border/70 bg-card/70 p-4 shadow-sm backdrop-blur sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsFiltersOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full px-1 py-1 text-sm font-medium text-foreground transition hover:bg-accent/60"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          {t("artisansPage.filters")}
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
              isFiltersOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>
        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>{filteredCount}</span>
          <span>/</span>
          <span>{totalCount}</span>
        </div>
      </div>

      <div
        className={`grid transition-all duration-300 ease-out ${
          isFiltersOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid items-center gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
            <div className="relative">
              <Search
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground ${
                  isRtl ? "right-3" : "left-3"
                }`}
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("artisansPage.searchPlaceholder")}
                className={`h-11 rounded-full border-border/70 bg-background/80 ${
                  isRtl ? "pr-10 pl-10" : "pl-10 pr-10"
                }`}
              />
              {search.trim().length > 0 && (
                <button
                  type="button"
                  aria-label={t("artisansPage.reset")}
                  onClick={() => setSearch("")}
                  className={`absolute top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground ${
                    isRtl ? "left-2" : "right-2"
                  }`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as ArtisanSort)}
            >
              <SelectTrigger className="h-11 w-full rounded-full border-border/70 bg-background/80 px-4 text-sm">
                <SelectValue placeholder={activeSortLabel} />
              </SelectTrigger>
              <SelectContent className="w-64">
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={minRating} onValueChange={setMinRating}>
              <SelectTrigger className="h-11 w-full rounded-full border-border/70 bg-background/80 px-4 text-sm">
                <SelectValue placeholder={activeRatingLabel} />
              </SelectTrigger>
              <SelectContent className="w-56">
                {ratingFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full"
              onClick={onReset}
            >
              {t("artisansPage.reset")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArtisansFilters;
