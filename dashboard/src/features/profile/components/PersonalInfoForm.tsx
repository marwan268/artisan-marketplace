import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuthUser } from "@/services/api/auth";
import { useUpdateProfile } from "@/features/profile/api/use-update-profile";
import { ProfileImageUpload } from "./ProfileImageUpload";

interface PersonalInfoFormProps {
  user: AuthUser;
}

export function PersonalInfoForm({ user }: PersonalInfoFormProps) {
  const updateProfile = useUpdateProfile();

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const hasChanges =
    firstName.trim() !== user.firstName ||
    lastName.trim() !== user.lastName ||
    imageFile !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;

    updateProfile.mutate(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        ...(imageFile ? { profileImage: imageFile } : {}),
      },
      {
        onSuccess: () => {
          toast.success("Personal info updated");
          setImageFile(null);
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to update personal info");
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Information</CardTitle>
        <CardDescription>Update your name and profile photo</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ProfileImageUpload
            currentImage={user.profileImage}
            onFileSelect={setImageFile}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium">
                First name
              </label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium">
                Last name
              </label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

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
