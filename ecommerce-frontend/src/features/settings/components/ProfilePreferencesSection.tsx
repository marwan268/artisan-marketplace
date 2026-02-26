import { useEffect, useMemo, useState } from "react";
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
import { useCurrencyStore } from "@/stores/currency.store";

const profileSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(2).max(50),
  language: z.string().trim().min(2),
  timezone: z.string().trim().min(2),
  currency: z.enum(["MAD", "USD"]),
});

type ProfileValues = z.infer<typeof profileSchema>;

const PREFS_KEY = "settings.profilePreferences";
const resolveCurrency = (value?: string): "MAD" | "USD" =>
  value === "USD" ? "USD" : "MAD";

interface ProfilePreferencesSectionProps {
  user: User;
}

function ProfilePreferencesSection({ user }: ProfilePreferencesSectionProps) {
  const { t, i18n } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const updateCurrentUserMutation = useUpdateCurrentUser();
  const currency = useCurrencyStore((state) => state.currency);
  const setCurrency = useCurrencyStore((state) => state.setCurrency);
  const activeLanguage = (user.language ||
    i18n.resolvedLanguage ||
    i18n.language ||
    "en") as "en" | "fr" | "ar";
  const languageLabel = useMemo(() => {
    if (activeLanguage === "fr") return t("settings.languageFrench");
    if (activeLanguage === "ar") return t("settings.languageArabic");
    return t("settings.languageEnglish");
  }, [activeLanguage, t]);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      language: activeLanguage,
      timezone: "UTC+00:00",
      currency: resolveCurrency(currency),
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
      language: activeLanguage,
      timezone: localPrefs.timezone || "UTC+00:00",
      currency: localPrefs.currency
        ? resolveCurrency(localPrefs.currency)
        : resolveCurrency(currency),
    });
  }, [activeLanguage, currency, form, user]);

  const values = form.watch();

  const onSubmit = async (data: ProfileValues) => {
    try {
      await updateCurrentUserMutation.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
        language: data.language as "en" | "fr" | "ar",
      });
      await i18n.changeLanguage(data.language);
      localStorage.setItem("app.language", data.language);

      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          timezone: data.timezone,
          currency: data.currency,
        }),
      );
      setCurrency(data.currency);

      toast.success(t("settings.profilePrefsUpdated"));
      setIsEditing(false);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("settings.profilePrefsUpdateFailed")),
      );
    }
  };

  return (
    <EditableSection
      title={t("settings.profilePreferences")}
      description={t("settings.profilePreferencesDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">
            {values.firstName} {values.lastName}
          </p>
          <p className="text-muted-foreground">
            {t("settings.language")}: {languageLabel}
          </p>
          <p className="text-muted-foreground">
            {t("settings.timezone")}: {values.timezone}
          </p>
          <p className="text-muted-foreground">
            {t("settings.currency")}: {values.currency}
          </p>
          <p className="text-muted-foreground">
            {t("settings.email")}: {user.email}
          </p>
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
                  <FieldLabel htmlFor="settings-first-name">
                    {t("settings.firstName")}
                  </FieldLabel>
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
                  <FieldLabel htmlFor="settings-last-name">
                    {t("settings.lastName")}
                  </FieldLabel>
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
                  <FieldLabel htmlFor="settings-language">
                    {t("settings.language")}
                  </FieldLabel>
                  <select
                    id="settings-language"
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-base shadow-sm transition-colors focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    aria-invalid={fieldState.invalid}
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                  >
                    <option value="en">{t("settings.languageEnglish")}</option>
                    <option value="fr">{t("settings.languageFrench")}</option>
                    <option value="ar">{t("settings.languageArabic")}</option>
                  </select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="timezone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-timezone">
                    {t("settings.timezone")}
                  </FieldLabel>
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
                  <FieldLabel htmlFor="settings-currency">
                    {t("settings.currency")}
                  </FieldLabel>
                  <select
                    id="settings-currency"
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-base shadow-sm transition-colors focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    aria-invalid={fieldState.invalid}
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                  >
                    <option value="MAD">MAD</option>
                    <option value="USD">USD</option>
                  </select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={updateCurrentUserMutation.isPending}>
              {updateCurrentUserMutation.isPending
                ? t("settings.saving")
                : t("settings.saveChanges")}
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
