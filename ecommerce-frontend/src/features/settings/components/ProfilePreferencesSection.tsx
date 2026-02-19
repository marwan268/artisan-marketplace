import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";
import { toast } from "sonner";

import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/services/api/errors";
import type { User } from "@/services/api/users";
import { useUpdateCurrentUser } from "@/features/users/api/use-update-current-user";
import EditableSection from "@/features/settings/components/EditableSection";

const profileSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(2).max(50),
  language: z.string().trim().min(2),
  timezone: z.string().trim().min(2),
  currency: z.string().trim().min(2),
});

type ProfileValues = z.infer<typeof profileSchema>;

const PREFS_KEY = "settings.profilePreferences";

interface ProfilePreferencesSectionProps {
  user: User;
}

function ProfilePreferencesSection({ user }: ProfilePreferencesSectionProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const updateCurrentUserMutation = useUpdateCurrentUser();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      language: "English",
      timezone: "UTC+00:00",
      currency: "USD",
    },
  });

  useEffect(() => {
    const stored = localStorage.getItem(PREFS_KEY);
    let localPrefs: Partial<ProfileValues> = {};
    if (stored) {
      try {
        localPrefs = JSON.parse(stored) as Partial<ProfileValues>;
      } catch {
        localPrefs = {};
      }
    }

    form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      language: localPrefs.language || "English",
      timezone: localPrefs.timezone || "UTC+00:00",
      currency: localPrefs.currency || "USD",
    });
  }, [user, form]);

  const values = form.watch();

  const onSubmit = async (data: ProfileValues) => {
    try {
      await updateCurrentUserMutation.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
      });

      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          language: data.language,
          timezone: data.timezone,
          currency: data.currency,
        }),
      );

      toast.success("Profile preferences updated.");
      setIsEditing(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update profile preferences."));
    }
  };

  return (
    <EditableSection
      title={t("settings.profilePreferences")}
      description="Connected to backend for first and last name."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">
            {values.firstName} {values.lastName}
          </p>
          <p className="text-muted-foreground">Language: {values.language}</p>
          <p className="text-muted-foreground">Timezone: {values.timezone}</p>
          <p className="text-muted-foreground">Currency: {values.currency}</p>
          <p className="text-muted-foreground">Email: {user.email}</p>
        </div>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-first-name">First name</FieldLabel>
                  <Input {...field} id="settings-first-name" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="lastName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-last-name">Last name</FieldLabel>
                  <Input {...field} id="settings-last-name" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Controller
              name="language"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-language">Language</FieldLabel>
                  <Input {...field} id="settings-language" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="timezone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-timezone">Timezone</FieldLabel>
                  <Input {...field} id="settings-timezone" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="currency"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-currency">Currency</FieldLabel>
                  <Input {...field} id="settings-currency" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={updateCurrentUserMutation.isPending}>
              {updateCurrentUserMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
              {t("settings.done")}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </EditableSection>
  );
}

export default ProfilePreferencesSection;
