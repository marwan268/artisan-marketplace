import { type ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MailCheck,
  Pencil,
  Save,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resendVerification } from "@/services/auth/auth.api";
import { uploadProfileImage } from "@/services/upload/cloudinary.api";
import {
  getCurrentClientProfile,
  type UpdateClientProfilePayload,
  updateCurrentClientProfile,
} from "@/services/user/profile.api";

const TOKEN_STORAGE_KEY = "auth_token";

const profileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  profileImage: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^https?:\/\/\S+$/i.test(value), {
      message: "Please enter a valid image URL",
    }),
  profileImagePublicId: z.string().trim().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function formatDate(value?: string) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString();
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-destructive text-sm">{message}</p>;
}

function isHttpUrl(value?: string) {
  return Boolean(value && /^https?:\/\/\S+$/i.test(value));
}

function getDefaultAvatarUrl(firstName: string, lastName: string) {
  const configuredDefault = import.meta.env.VITE_DEFAULT_PROFILE_IMAGE_URL as
    | string
    | undefined;
  if (configuredDefault) return configuredDefault;

  const fullName = `${firstName} ${lastName}`.trim() || "Client";
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=e5e7eb&color=111827`;
}

function Profile() {
  const queryClient = useQueryClient();
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const [isEditing, setIsEditing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      profileImage: "",
      profileImagePublicId: "",
    },
  });

  const profileQuery = useQuery({
    queryKey: ["client-profile"],
    queryFn: getCurrentClientProfile,
    enabled: Boolean(token),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (values: UpdateClientProfilePayload) => updateCurrentClientProfile(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["client-profile"] });
      setIsEditing(false);
    },
  });
  const resendVerificationMutation = useMutation({
    mutationFn: (email: string) => resendVerification({ email }),
  });
  const uploadImageMutation = useMutation({
    mutationFn: uploadProfileImage,
    onSuccess: (uploadResult) => {
      form.setValue("profileImage", uploadResult.secureUrl, {
        shouldDirty: true,
      });
      form.setValue("profileImagePublicId", uploadResult.publicId, {
        shouldDirty: true,
      });
      setUploadError(null);
    },
    onError: (error) => {
      setUploadError(error.message);
    },
  });

  useEffect(() => {
    const user = profileQuery.data?.data.user;
    if (!user) return;

    form.reset({
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      profileImage: user.profileImage ?? "",
      profileImagePublicId: user.profileImagePublicId ?? "",
    });
  }, [form, profileQuery.data]);

  if (!token) {
    return (
      <section className="rounded-xl border p-6">
        <h1 className="mb-2 text-2xl font-bold">Profile</h1>
        <p className="text-muted-foreground">
          Please log in first to see and edit your profile information.
        </p>
      </section>
    );
  }

  if (profileQuery.isLoading) {
    return (
      <section className="flex items-center gap-2 rounded-xl border p-6">
        <Loader2 className="size-4 animate-spin" />
        <p className="text-muted-foreground">Loading your profile...</p>
      </section>
    );
  }

  if (profileQuery.isError || !profileQuery.data?.data.user) {
    return (
      <section className="rounded-xl border p-6">
        <h1 className="mb-2 text-2xl font-bold">Profile</h1>
        <p className="text-destructive text-sm">
          {profileQuery.error?.message ?? "Failed to load your profile."}
        </p>
      </section>
    );
  }

  const user = profileQuery.data.data.user;
  const handleCancelEdit = () => {
    form.reset({
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      profileImage: user.profileImage ?? "",
      profileImagePublicId: user.profileImagePublicId ?? "",
    });
    setUploadError(null);
    setIsEditing(false);
  };
  const previewImage =
    form.watch("profileImage") && isEditing
      ? form.watch("profileImage")
      : user.profileImage;
  const imageSrc = isHttpUrl(previewImage)
    ? previewImage
    : getDefaultAvatarUrl(user.firstName, user.lastName);
  const handleProfileImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxBytes = 2 * 1024 * 1024;

    if (!allowedTypes.includes(selectedFile.type)) {
      setUploadError("Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    if (selectedFile.size > maxBytes) {
      setUploadError("Image must be 2MB or smaller.");
      return;
    }

    setUploadError(null);
    uploadImageMutation.mutate(selectedFile);
  };

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4">
      <div className="rounded-2xl border bg-card p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Edit Profile</h1>
            <p className="text-muted-foreground text-sm">
              View your account details and update your profile information.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <Button type="button" variant="outline" onClick={() => setIsEditing(true)}>
                <Pencil className="mr-2 size-4" />
                Edit
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={handleCancelEdit}>
                <X className="mr-2 size-4" />
                Cancel
              </Button>
            )}
            <UserCircle className="text-muted-foreground size-8" />
          </div>
        </div>

        <div className="mb-6 flex items-center gap-4 rounded-xl border p-4">
          <img
            src={imageSrc}
            alt="Profile avatar"
            className="size-20 rounded-full border object-cover"
            onError={(event) => {
              event.currentTarget.src = getDefaultAvatarUrl(user.firstName, user.lastName);
            }}
          />
          <div className="space-y-2">
            <p className="text-sm font-medium">Profile photo</p>
            {isEditing ? (
              <>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleProfileImageSelect}
                  disabled={uploadImageMutation.isPending}
                />
                <p className="text-muted-foreground text-xs">Max file size: 2MB</p>
              </>
            ) : (
              <p className="text-muted-foreground text-xs">
                Click Edit to upload a new profile picture.
              </p>
            )}
            {uploadImageMutation.isPending ? (
              <p className="text-sm text-blue-700">Uploading image...</p>
            ) : null}
            {uploadError ? <p className="text-destructive text-sm">{uploadError}</p> : null}
          </div>
        </div>

        <div className="mb-6 grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="text-muted-foreground size-4" />
            <span>{user.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="text-muted-foreground size-4" />
            <span>Role: {user.role ?? "user"}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="text-muted-foreground size-4" />
            <span>{user.isVerified ? "Verified account" : "Not verified yet"}</span>
          </div>
          <p className="text-muted-foreground text-sm">Joined: {formatDate(user.createdAt)}</p>
        </div>

        {!user.isVerified ? (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
            <p className="mb-2 font-medium text-amber-800">Your email is not verified yet.</p>
            <p className="mb-3 text-amber-700">
              Verify your email to access verified-only features.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => resendVerificationMutation.mutate(user.email)}
              disabled={resendVerificationMutation.isPending}
            >
              {resendVerificationMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <MailCheck className="mr-2 size-4" />
                  Send verification email
                </>
              )}
            </Button>
            {resendVerificationMutation.error ? (
              <p className="mt-2 text-sm text-red-700">{resendVerificationMutation.error.message}</p>
            ) : null}
            {resendVerificationMutation.isSuccess ? (
              <p className="mt-2 text-sm text-green-700">
                Verification email sent. Please check your inbox.
              </p>
            ) : null}
          </div>
        ) : null}

        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) =>
            updateProfileMutation.mutate({
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              profileImage: values.profileImage?.trim() || undefined,
            }),
          )}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-first-name">First name</Label>
              {isEditing ? (
                <Input id="profile-first-name" {...form.register("firstName")} />
              ) : (
                <Input id="profile-first-name" value={user.firstName} disabled readOnly />
              )}
              <FieldError message={form.formState.errors.firstName?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-last-name">Last name</Label>
              {isEditing ? (
                <Input id="profile-last-name" {...form.register("lastName")} />
              ) : (
                <Input id="profile-last-name" value={user.lastName} disabled readOnly />
              )}
              <FieldError message={form.formState.errors.lastName?.message} />
            </div>
          </div>

          <input type="hidden" {...form.register("profileImage")} />
          <input type="hidden" {...form.register("profileImagePublicId")} />

          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" disabled value={user.email} />
            <p className="text-muted-foreground text-xs">
              Email cannot be changed here. It is tied to login and verification.
            </p>
          </div>

          {updateProfileMutation.error ? (
            <p className="text-destructive text-sm">{updateProfileMutation.error.message}</p>
          ) : null}

          {updateProfileMutation.isSuccess ? (
            <p className="text-sm text-green-700">Your profile has been updated.</p>
          ) : null}

          {isEditing ? (
            <Button
              type="submit"
              disabled={updateProfileMutation.isPending || uploadImageMutation.isPending}
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 size-4" />
                  Save changes
                </>
              )}
            </Button>
          ) : null}
        </form>
      </div>
    </section>
  );
}

export default Profile;
