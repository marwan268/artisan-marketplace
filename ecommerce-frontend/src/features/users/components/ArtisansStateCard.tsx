import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";

interface ArtisansStateCardProps {
  type: "loading" | "empty";
  hasFilters: boolean;
}

function ArtisansStateCard({ type, hasFilters }: ArtisansStateCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardContent className="py-10 text-sm text-muted-foreground">
        {type === "loading"
          ? t("artisansPage.loading")
          : hasFilters
            ? t("artisansPage.noResults")
            : t("artisansPage.noArtisans")}
      </CardContent>
    </Card>
  );
}

export default ArtisansStateCard;
