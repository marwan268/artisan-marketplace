import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuthUser } from "@/services/api/auth";
import { useUpdateProfile } from "@/features/profile/api/use-update-profile";
import { LocationMapPicker } from "./LocationMapPicker";

interface Coordinates {
  lat: number;
  lng: number;
}

interface ArtisanProfileFormProps {
  user: AuthUser;
}

function coordsEqual(a: Coordinates | null, b: Coordinates | undefined | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    Math.abs(a.lat - b.lat) < 0.00001 &&
    Math.abs(a.lng - b.lng) < 0.00001
  );
}

export function ArtisanProfileForm({ user }: ArtisanProfileFormProps) {
  const updateProfile = useUpdateProfile();

  const [bio, setBio] = useState(user.bio ?? "");
  const [specialty, setSpecialty] = useState(user.specialty ?? "");
  const [location, setLocation] = useState(user.location ?? "");
  const [coordinates, setCoordinates] = useState<Coordinates | null>(
    user.locationCoordinates ?? null,
  );

  const hasChanges =
    bio.trim() !== (user.bio ?? "") ||
    specialty.trim() !== (user.specialty ?? "") ||
    location.trim() !== (user.location ?? "") ||
    !coordsEqual(coordinates, user.locationCoordinates);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateProfile.mutate(
      {
        bio: bio.trim(),
        specialty: specialty.trim(),
        location: location.trim(),
        ...(coordinates
          ? { locationLat: coordinates.lat, locationLng: coordinates.lng }
          : {}),
      },
      {
        onSuccess: () => toast.success("Artisan profile updated"),
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to update profile");
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Artisan Profile</CardTitle>
        <CardDescription>
          This information is visible to buyers on your storefront
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="bio" className="text-sm font-medium">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Tell buyers about yourself and your craft..."
              className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
            />
            <p className="text-xs text-muted-foreground text-right">{bio.length}/500</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="specialty" className="text-sm font-medium">
                Specialty
              </label>
              <Input
                id="specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                maxLength={120}
                placeholder="e.g. Leather goods, Ceramics, Textiles..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="location" className="text-sm font-medium">
                Location
              </label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={120}
                placeholder="e.g. Marrakech, Fes, Casablanca..."
              />
            </div>
          </div>

          <LocationMapPicker value={coordinates} onChange={setCoordinates} />

          <div className="flex justify-end">
            <Button type="submit" disabled={!hasChanges || updateProfile.isPending}>
              {updateProfile.isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
