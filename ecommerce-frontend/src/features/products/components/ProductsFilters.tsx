import { type FormEvent } from "react";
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
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
  searchInput: string;
  searchError: string | null;
  selectedSort: string;
  selectedCategories: string[];
  categories: Category[];
  getCategoryLabel?: (name: string) => string;
  isCategoriesOpen: boolean;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (event: FormEvent) => void;
  onSortChange: (value: string) => void;
  onReset: () => void;
  onToggleCategoriesOpen: () => void;
  onCategoryChange: (categoryId: string, checked: boolean) => void;
}

function ProductsFilters({
  searchInput,
  searchError,
  selectedSort,
  selectedCategories,
  categories,
  getCategoryLabel,
  isCategoriesOpen,
  onSearchInputChange,
  onSearchSubmit,
  onSortChange,
  onReset,
  onToggleCategoriesOpen,
  onCategoryChange,
}: ProductsFiltersProps) {
  const { t } = useTranslation();

  return (
    <div className="mb-6 rounded-2xl border border-border/70 bg-card/60 p-4">
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground">
        <SlidersHorizontal className="h-4 w-4" />
        {t("productsPage.filters")}
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <form className="flex flex-col gap-1" onSubmit={onSearchSubmit}>
          <div className="flex items-center gap-2">
            <Input
              value={searchInput}
              onChange={(event) => onSearchInputChange(event.target.value)}
              placeholder={t("productsPage.searchPlaceholder")}
              className="h-10"
            />
            <Button type="submit" size="sm" className="h-10 px-3">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          {searchError && <p className="text-xs text-red-500">{searchError}</p>}
        </form>

        <select
          value={selectedSort}
          onChange={(event) => onSortChange(event.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="-createdAt">{t("productsPage.sortNewest")}</option>
          <option value="createdAt">{t("productsPage.sortOldest")}</option>
          <option value="price">{t("productsPage.sortPriceLow")}</option>
          <option value="-price">{t("productsPage.sortPriceHigh")}</option>
        </select>

        <Button type="button" variant="outline" className="h-10" onClick={onReset}>
          {t("productsPage.reset")}
        </Button>
      </div>

      <div className="mt-4 rounded-xl border border-border/70 bg-background/40 p-3">
        <button
          type="button"
          onClick={onToggleCategoriesOpen}
          className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left transition hover:bg-accent/60"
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
                      "inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      checked
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border/70 hover:bg-accent",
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
  );
}

export default ProductsFilters;
