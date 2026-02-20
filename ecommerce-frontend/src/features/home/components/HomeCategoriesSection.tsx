import type { Category } from "@/services/api/categories";
import {
  ArrowRight,
  Gem,
  Hammer,
  Home,
  Image,
  Lamp,
  Palette,
  Shirt,
  SquareAsterisk,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const getCategoryIcon = (name: string) => {
  const normalized = name.toLowerCase();

  if (normalized.includes("furniture")) return Home;
  if (normalized.includes("decor")) return Palette;
  if (normalized.includes("pottery") || normalized.includes("ceramic")) return SquareAsterisk;
  if (normalized.includes("textile") || normalized.includes("weaving")) return Shirt;
  if (normalized.includes("jewelry")) return Gem;
  if (normalized.includes("leather") || normalized.includes("wood") || normalized.includes("metal")) {
    return Hammer;
  }
  if (normalized.includes("lighting")) return Lamp;
  if (normalized.includes("wall") || normalized.includes("art")) return Image;

  return Palette;
};

interface HomeCategoriesSectionProps {
  categories: Category[];
  showAll: boolean;
  onToggleShowAll: () => void;
  getCategoryLabel?: (value: string) => string;
}

function HomeCategoriesSection({
  categories,
  showAll,
  onToggleShowAll,
  getCategoryLabel,
}: HomeCategoriesSectionProps) {
  const { t } = useTranslation();
  const spotlightCategories = showAll ? categories.slice(0, 10) : categories.slice(0, 6);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
            {t("home.shopByCategory")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("home.shopByCategoryDesc")}
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/products">
            {t("home.viewAllProducts")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {spotlightCategories.length === 0 && (
          <Card className="rounded-2xl border-border/70 col-span-full">
            <CardContent className="py-8 text-sm text-muted-foreground">
              {t("home.categoriesEmpty")}
            </CardContent>
          </Card>
        )}

        {spotlightCategories.map((category) => {
          const categoryId = category.id ?? category._id;
          const icon = getCategoryIcon(category.name);
          const CategoryIcon = icon;
          const label = getCategoryLabel ? getCategoryLabel(category.name) : category.name;

          return (
            <Link key={categoryId} to={`/products?category=${categoryId}`} className="group">
              <Card className="h-full rounded-xl border-border/70 bg-card/70 py-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md">
                <CardContent className="flex items-center gap-2 p-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/60 bg-background text-foreground">
                    <CategoryIcon className="h-4 w-4" />
                  </span>
                  <span className="line-clamp-1 text-sm font-medium text-foreground">
                    {label}
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {categories.length > 6 && (
        <div className="flex justify-end">
          <Button type="button" variant="outline" className="rounded-full" onClick={onToggleShowAll}>
            {showAll ? t("home.showLess") : t("home.showMore")}
          </Button>
        </div>
      )}
    </section>
  );
}

export default HomeCategoriesSection;
