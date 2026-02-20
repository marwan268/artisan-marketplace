import { Link } from "react-router-dom";
import { Mail, MapPin, Package, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetArtisans } from "@/features/users/api/use-get-artisans";

function Artisans() {
  const { data: artisansResponse, isPending } = useGetArtisans();
  const artisans = artisansResponse?.data?.artisans ?? [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-4xl">
          Meet Our Artisans
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
          Discover the makers behind each piece. Explore their story, craft
          focus, and active collections.
        </p>
      </div>

      {isPending && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            Loading artisans...
          </CardContent>
        </Card>
      )}

      {!isPending && artisans.length === 0 && (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="py-10 text-sm text-muted-foreground">
            No artisans available yet.
          </CardContent>
        </Card>
      )}

      {!isPending && artisans.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((artisan) => {
            const initials =
              `${artisan.firstName[0] ?? ""}${artisan.lastName[0] ?? ""}`.toUpperCase() ||
              "A";
            const displayName = `${artisan.firstName} ${artisan.lastName}`.trim();

            return (
              <Card
                key={artisan._id}
                className="rounded-2xl border-border/70 bg-card/70 py-0 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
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
                        {artisan.specialty || "Independent artisan"}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {artisan.location || "Location not specified"}
                      </p>
                    </div>
                  </div>

                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {artisan.bio || "Crafting handmade products with quality and care."}
                  </p>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/70 bg-background/70 p-3">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Products</p>
                      <p className="text-sm font-semibold">{artisan.productCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Rating</p>
                      <p className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {artisan.averageRating.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Reviews</p>
                      <p className="text-sm font-semibold">{artisan.totalReviews}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button asChild className="flex-1">
                      <Link to={`/artisans/${artisan._id}`}>
                        <Package className="h-4 w-4" />
                        View products
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1">
                      <a href={`mailto:${artisan.email}`}>
                        <Mail className="h-4 w-4" />
                        Contact
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Artisans;
