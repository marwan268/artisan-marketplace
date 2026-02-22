import type { Artisan } from "@/services/api/users";
import ArtisanCard from "@/features/users/components/ArtisanCard";

interface ArtisansGridProps {
  artisans: Artisan[];
  translateDynamic: (value: string) => string;
}

function ArtisansGrid({ artisans, translateDynamic }: ArtisansGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {artisans.map((artisan) => (
        <ArtisanCard
          key={artisan._id}
          artisan={artisan}
          translateDynamic={translateDynamic}
        />
      ))}
    </div>
  );
}

export default ArtisansGrid;
