import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";
import { toast } from "sonner";
import { Camera } from "lucide-react";

import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useUpdateCurrentUser } from "@/features/users/api/use-update-current-user";
import { useUpdatePassword } from "@/features/accounts/api/use-update-password";
import { getApiErrorMessage } from "@/services/api/errors";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function Account() {
  const { t } = useTranslation();
  const [selectedProfileImage, setSelectedProfileImage] = useState<File | undefined>();
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const { data: currentUserResponse } = useGetCurrentUser();
  const updateCurrentUserMutation = useUpdateCurrentUser();
  const updatePasswordMutation = useUpdatePassword();

  const user = currentUserResponse?.data?.user;

  const profileSchema = useMemo(
    () =>
      z.object({
        firstName: z
          .string()
          .trim()
          .min(2, t("account.firstNameMin"))
          .max(50, t("account.firstNameMax")),
        lastName: z
          .string()
          .trim()
          .min(2, t("account.lastNameMin"))
          .max(50, t("account.lastNameMax")),
      }),
    [t],
  );

  const passwordSchema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("account.currentPasswordRequired")),
          newPassword: z
            .string()
            .min(8, t("account.newPasswordMin"))
            .max(100, t("account.newPasswordMax")),
          newPasswordConfirm: z.string().min(1, t("account.confirmPasswordRequired")),
        })
        .refine((data) => data.newPassword === data.newPasswordConfirm, {
          message: t("account.passwordsNotMatch"),
          path: ["newPasswordConfirm"],
        }),
    [t],
  );

  type ProfileFormValues = z.infer<typeof profileSchema>;
  type PasswordFormValues = z.infer<typeof passwordSchema>;

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      newPasswordConfirm: "",
    },
  });

  useEffect(() => {
    if (!user) return;
    profileForm.reset({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
    });
  }, [user, profileForm]);

  useEffect(() => {
    if (!selectedProfileImage) {
      setPreviewImageUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedProfileImage);
    setPreviewImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedProfileImage]);

  const avatarFallback = useMemo(() => {
    if (!user) return "U";
    return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  }, [user]);

  const profileImageSrc = previewImageUrl || user?.profileImage;

  const onSubmitProfile = async (values: ProfileFormValues) => {
    try {
      const response = await updateCurrentUserMutation.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        profileImage: selectedProfileImage,
      });

      toast.success(response.message || t("account.toastProfileUpdated"));
      setSelectedProfileImage(undefined);
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("account.toastProfileFailed")));
    }
  };

  const onSubmitPassword = async (values: PasswordFormValues) => {
    try {
      const response = await updatePasswordMutation.mutateAsync(values);
      toast.success(response.message || t("account.toastPasswordUpdated"));
      passwordForm.reset();
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("account.toastPasswordFailed")));
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("account.title")}</h1>
      <p className="mt-1 text-sm text-zinc-600">
        {t("account.subtitle")}
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t("account.profileDetails")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profileImageSrc} alt={t("account.profileDetails")} />
                <AvatarFallback>{avatarFallback}</AvatarFallback>
              </Avatar>
              <label
                htmlFor="profile-image-input"
                className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700"
              >
                <Camera className="h-4 w-4" />
              </label>
              <input
                id="profile-image-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setSelectedProfileImage(file);
                  }
                }}
              />
            </div>
            <div>
              <p className="text-lg font-semibold text-zinc-900">
                {user ? `${user.firstName} ${user.lastName}` : t("account.loading")}
              </p>
              <p className="text-sm text-zinc-500">
                {user?.isVerified
                  ? t("account.verifiedAccount")
                  : t("account.unverifiedAccount")}
              </p>
            </div>
          </div>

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
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>

              <Field>
                <FieldLabel htmlFor="account-email">{t("account.emailAddress")}</FieldLabel>
                <Input
                  id="account-email"
                  value={user?.email || ""}
                  disabled
                  readOnly
                />
              </Field>

              <div className="flex justify-start">
                <Button
                  type="submit"
                  disabled={updateCurrentUserMutation.isPending}
                  className="min-w-36"
                >
                  {updateCurrentUserMutation.isPending
                    ? t("account.saving")
                    : t("account.saveChanges")}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t("account.updatePasswordTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onSubmitPassword)}>
            <FieldGroup>
              <Controller
                name="currentPassword"
                control={passwordForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="account-current-password">
                      {t("account.currentPassword")}
                    </FieldLabel>
                    <Input
                      {...field}
                      id="account-current-password"
                      type="password"
                      placeholder={t("account.enterCurrentPassword")}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="newPassword"
                  control={passwordForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="account-new-password">
                        {t("account.newPassword")}
                      </FieldLabel>
                      <Input
                        {...field}
                        id="account-new-password"
                        type="password"
                        placeholder={t("account.newPassword")}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="newPasswordConfirm"
                  control={passwordForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="account-confirm-password">
                        {t("account.confirmNewPassword")}
                      </FieldLabel>
                      <Input
                        {...field}
                        id="account-confirm-password"
                        type="password"
                        placeholder={t("account.confirmNewPassword")}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <div className="flex justify-start">
                <Button
                  type="submit"
                  disabled={updatePasswordMutation.isPending}
                  className="min-w-36"
                >
                  {updatePasswordMutation.isPending
                    ? t("account.updating")
                    : t("account.updatePassword")}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

export default Account;
