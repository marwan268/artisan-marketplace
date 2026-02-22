import { Link } from "react-router-dom";
import { PackageSearch } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ProductsEmptyStateProps {
  onClearFilters: () => void;
}

function ProductsEmptyState({ onClearFilters }: ProductsEmptyStateProps) {
  const { t } = useTranslation();

  return (
    <Card className="mx-auto max-w-xl rounded-2xl border-border/70">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="rounded-full bg-muted p-3">
          <PackageSearch className="h-7 w-7 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">
            {t("productsPage.noProductsTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("productsPage.noProductsDescription")}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button type="button" variant="outline" onClick={onClearFilters}>
            {t("productsPage.clearFilters")}
          </Button>
          <Button asChild>
            <Link to="/">{t("productsPage.backHome")}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default ProductsEmptyState;
