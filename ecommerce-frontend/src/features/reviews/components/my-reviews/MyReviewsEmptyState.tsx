import type { TFunction } from "i18next";
import { Link } from "react-router-dom";
import { PackageSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface MyReviewsEmptyStateProps {
  t: TFunction;
}

function MyReviewsEmptyState({ t }: MyReviewsEmptyStateProps) {
  return (
    <Card className="mx-auto max-w-xl rounded-2xl border-border/70">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="rounded-full bg-muted p-3">
          <PackageSearch className="h-7 w-7 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">
            {t("reviews.noMyReviewsTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("reviews.noMyReviewsDescription")}
          </p>
        </div>
        <Button asChild>
          <Link to="/">{t("productsPage.backHome")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default MyReviewsEmptyState;
