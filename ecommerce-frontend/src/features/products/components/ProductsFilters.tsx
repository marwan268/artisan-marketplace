import { type FormEvent, useState } from "react";
import {
  ChevronDown,
  Gem,
  Hammer,
  Home,
  Image,
  Lamp,
  Palette,
  Search,
  Shirt,
  SlidersHorizontal,
  SquareAsterisk,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Category } from "@/services/api/categories";
import { getCategoryId } from "@/features/products/utils/products-filters";

const getCategoryIcon = (name: string) => {
  const normalized = name.toLowerCase();

  if (normalized.includes("furniture")) return Home;
  if (normalized.includes("decor")) return Palette;
  if (normalized.includes("pottery") || normalized.includes("ceramic")) return SquareAsterisk;
  if (normalized.includes("textile") || normalized.includes("weaving")) return Shirt;
  if (normalized.includes("jewelry")) return Gem;
  if (normalized.includes("leather")) return Hammer;
  if (normalized.includes("wood")) return Hammer;
  if (normalized.includes("metal")) return Hammer;
  if (normalized.includes("lighting")) return Lamp;
  if (normalized.includes("wall") || normalized.includes("art")) return Image;

  return Palette;
};

interface ProductsFiltersProps {
  productsCount: number;
  searchInput: string;
  searchError: string | null;
  selectedSort: string;
  selectedMinRating: string;
  selectedCategories: string[];
  categories: Category[];
  getCategoryLabel?: (name: string) => string;
  isCategoriesOpen: boolean;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (event: FormEvent) => void;
  onSortChange: (value: string) => void;
  onMinRatingChange: (value: string) => void;
  onReset: () => void;
  onToggleCategoriesOpen: () => void;
  onCategoryChange: (categoryId: string, checked: boolean) => void;
}

function ProductsFilters({
  productsCount,
  searchInput,
  searchError,
  selectedSort,
  selectedMinRating,
  selectedCategories,
  categories,
  getCategoryLabel,
  isCategoriesOpen,
  onSearchInputChange,
  onSearchSubmit,
  onSortChange,
  onMinRatingChange,
  onReset,
  onToggleCategoriesOpen,
  onCategoryChange,
}: ProductsFiltersProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const hasSearch = searchInput.trim().length > 0;
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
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
          {t("productsPage.filters")}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-300",
              isFiltersOpen ? "rotate-180" : "rotate-0",
            )}
          />
        </button>
        <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-xs text-muted-foreground">
          <span>{t("productsPage.title")}:</span>
          <span className="font-medium text-foreground">{productsCount}</span>
        </div>
      </div>

      <div
        className={cn(
          "grid transition-all duration-300 ease-out",
          isFiltersOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-4">
            <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <form className="flex flex-col gap-1" onSubmit={onSearchSubmit}>
                <div className="relative flex items-center gap-2">
                  <Search
                    className={cn(
                      "pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                      isRtl ? "right-3" : "left-3",
                    )}
                  />
                  <Input
                    value={searchInput}
                    onChange={(event) => onSearchInputChange(event.target.value)}
                    placeholder={t("productsPage.searchPlaceholder")}
                    className={cn(
                      "h-11 rounded-full border-border/70 bg-background/80",
                      isRtl ? "pr-10 pl-20" : "pl-10 pr-20",
                    )}
                  />
                  {hasSearch && (
                    <button
                      type="button"
                      aria-label={t("productsPage.reset")}
                      onClick={() => onSearchInputChange("")}
                      className={cn(
                        "absolute top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground",
                        isRtl ? "left-14" : "right-14",
                      )}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <Button
                    type="submit"
                    size="sm"
                    className={cn(
                      "absolute top-1/2 h-8 w-8 -translate-y-1/2 rounded-full p-0",
                      isRtl ? "left-2" : "right-2",
                    )}
                  >
                    <Search className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {searchError && <p className="text-xs text-red-500">{searchError}</p>}
              </form>

              <Select value={selectedSort} onValueChange={onSortChange}>
                <SelectTrigger className="h-11 w-full rounded-full border-border/70 bg-background/80 px-4 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-createdAt">{t("productsPage.sortNewest")}</SelectItem>
                  <SelectItem value="createdAt">{t("productsPage.sortOldest")}</SelectItem>
                  <SelectItem value="price">{t("productsPage.sortPriceLow")}</SelectItem>
                  <SelectItem value="-price">{t("productsPage.sortPriceHigh")}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedMinRating} onValueChange={onMinRatingChange}>
                <SelectTrigger className="h-11 w-full rounded-full border-border/70 bg-background/80 px-4 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("artisansPage.minRatingAll")}</SelectItem>
                  <SelectItem value="4.5">4.5+</SelectItem>
                  <SelectItem value="4">4.0+</SelectItem>
                  <SelectItem value="3">3.0+</SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-full border-border/70"
                onClick={onReset}
              >
                {t("productsPage.reset")}
              </Button>
            </div>

            {selectedCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {categories
                  .filter((category) => selectedCategories.includes(getCategoryId(category)))
                  .map((category) => {
                    const categoryId = getCategoryId(category);
                    const displayName = getCategoryLabel
                      ? getCategoryLabel(category.name)
                      : category.name;
                    return (
                      <button
                        key={`selected-${categoryId}`}
                        type="button"
                        onClick={() => onCategoryChange(categoryId, false)}
                        className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-foreground transition hover:bg-primary/15"
                      >
                        <X className="h-3 w-3" />
                        {displayName}
                      </button>
                    );
                  })}
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-border/70 bg-background/40 p-3">
              <button
                type="button"
                onClick={onToggleCategoriesOpen}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition hover:bg-accent/60"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("productsPage.categoriesMultiSelect")}
                </p>
                <div className="inline-flex items-center gap-2">
                  {selectedCategories.length > 0 && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-foreground">
                      {selectedCategories.length}
                    </span>
                  )}
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform duration-300",
                      isCategoriesOpen ? "rotate-180" : "rotate-0",
                    )}
                  />
                </div>
              </button>

              <div
                className={cn(
                  "grid transition-all duration-300 ease-out",
                  isCategoriesOpen
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => {
                      const categoryId = getCategoryId(category);
                      if (!categoryId) return null;

                      const checked = selectedCategories.includes(categoryId);
                      const displayName = getCategoryLabel
                        ? getCategoryLabel(category.name)
                        : category.name;
                      const CategoryIcon = getCategoryIcon(category.name);

                      return (
                        <div
                          key={categoryId}
                          role="button"
                          tabIndex={0}
                          onClick={() => onCategoryChange(categoryId, !checked)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              onCategoryChange(categoryId, !checked);
                            }
                          }}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                            checked
                              ? "border-primary bg-primary/10 text-foreground shadow-sm"
                              : "border-border/70 bg-background/70 hover:bg-accent",
                          )}
                        >
                          <Checkbox checked={checked} className="pointer-events-none" />
                          <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="truncate">{displayName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductsFilters;
