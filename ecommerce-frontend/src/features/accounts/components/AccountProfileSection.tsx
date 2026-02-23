import { Camera } from "lucide-react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import EditableSection from "@/features/settings/components/EditableSection";
import type { ProfileFormValues } from "@/features/accounts/hooks/use-account-page";
import type { User } from "@/services/api/users";

interface AccountProfileSectionProps {
  user: User | undefined;
  isVerified: boolean;
  isProfileEditing: boolean;
  avatarFallback: string;
  profileImageSrc?: string | null;
  profileForm: UseFormReturn<ProfileFormValues>;
  onToggleEdit: () => void;
  onSubmitProfile: (values: ProfileFormValues) => Promise<void>;
  setSelectedProfileImage: (file: File | undefined) => void;
  isSaving: boolean;
}

function AccountProfileSection({
  user,
  isVerified,
  isProfileEditing,
  avatarFallback,
  profileImageSrc,
  profileForm,
  onToggleEdit,
  onSubmitProfile,
  setSelectedProfileImage,
  isSaving,
}: AccountProfileSectionProps) {
  const { t } = useTranslation();

  return (
    <EditableSection
      title={t("account.profileDetails")}
      description={isVerified ? undefined : t("account.verificationLockedHint")}
      isEditing={isProfileEditing}
      onToggleEdit={onToggleEdit}
      summary={
        <div className="mb-1 flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profileImageSrc || undefined} alt={t("account.profileDetails")} />
              <AvatarFallback>{avatarFallback}</AvatarFallback>
            </Avatar>
            {isProfileEditing && (
              <label
                htmlFor="profile-image-input"
                className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700"
              >
                <Camera className="h-4 w-4" />
              </label>
            )}
            <input
              id="profile-image-input"
              type="file"
              accept="image/*"
              className="hidden"
              disabled={!isProfileEditing || !isVerified}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setSelectedProfileImage(file);
              }}
            />
          </div>
          <div>
            <p className="text-lg font-semibold text-zinc-900">
              {user ? `${user.firstName} ${user.lastName}` : t("account.loading")}
            </p>
            <p className="text-sm text-zinc-500">
              {user?.isVerified ? t("account.verifiedAccount") : t("account.unverifiedAccount")}
            </p>
          </div>
        </div>
      }
    >
      <form onSubmit={profileForm.handleSubmit(onSubmitProfile)}>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={profileForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account-first-name">{t("account.firstName")}</FieldLabel>
                  <Input
                    {...field}
                    id="account-first-name"
                    placeholder={t("account.firstName")}
                    aria-invalid={fieldState.invalid}
                    disabled={!isProfileEditing || !isVerified}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="lastName"
              control={profileForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account-last-name">{t("account.lastName")}</FieldLabel>
                  <Input
                    {...field}
                    id="account-last-name"
                    placeholder={t("account.lastName")}
                    aria-invalid={fieldState.invalid}
                    disabled={!isProfileEditing || !isVerified}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <Field>
            <FieldLabel htmlFor="account-email">{t("account.emailAddress")}</FieldLabel>
            <Input id="account-email" value={user?.email || ""} disabled readOnly />
          </Field>

          <div className="flex justify-start">
            <Button type="submit" disabled={isSaving || !isVerified} className="min-w-36">
              {isSaving ? t("account.saving") : t("account.saveChanges")}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </EditableSection>
  );
}

export default AccountProfileSection;
