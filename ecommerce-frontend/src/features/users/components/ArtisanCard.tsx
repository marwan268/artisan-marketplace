import { Link } from "react-router-dom";
import { Mail, MapPin, Package, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Artisan } from "@/services/api/users";

const getDisplayName = (artisan: Artisan): string =>
  `${artisan.firstName} ${artisan.lastName}`.trim();

interface ArtisanCardProps {
  artisan: Artisan;
  translateDynamic: (value: string) => string;
  showContact?: boolean;
}

function ArtisanCard({
  artisan,
  translateDynamic,
  showContact = true,
}: ArtisanCardProps) {
  const { t } = useTranslation();
  const initials =
    `${artisan.firstName[0] ?? ""}${artisan.lastName[0] ?? ""}`.toUpperCase() ||
    "A";
  const displayName = getDisplayName(artisan);

  return (
    <Card className="rounded-2xl border-border/70 bg-card/70 py-0 transition-all hover:-translate-y-1 hover:shadow-lg">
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
            <p className="text-[11px] text-muted-foreground">
              {t("artisansPage.products")}
            </p>
            <p className="text-sm font-semibold">{artisan.productCount}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">
              {t("artisansPage.rating")}
            </p>
            <p className="inline-flex items-center gap-1 text-sm font-semibold">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {artisan.averageRating.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">
              {t("artisansPage.reviews")}
            </p>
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
          {showContact && (
            <Button asChild variant="outline" className="flex-1">
              <a href={`mailto:${artisan.email}`}>
                <Mail className="h-4 w-4" />
                {t("artisansPage.contact")}
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default ArtisanCard;
