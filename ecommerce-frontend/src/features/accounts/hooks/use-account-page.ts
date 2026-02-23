import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import * as z from "zod";

import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useUpdatePassword } from "@/features/accounts/api/use-update-password";
import { useUpdateCurrentUser } from "@/features/users/api/use-update-current-user";
import { getApiErrorMessage } from "@/services/api/errors";

export const profileSchemaFactory = (t: (key: string) => string) =>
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
  });

export const passwordSchemaFactory = (t: (key: string) => string) =>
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
    });

export type ProfileFormValues = z.infer<ReturnType<typeof profileSchemaFactory>>;
export type PasswordFormValues = z.infer<ReturnType<typeof passwordSchemaFactory>>;

function useAccountPage() {
  const { t } = useTranslation();
  const [selectedProfileImage, setSelectedProfileImage] = useState<File | undefined>();
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [isPasswordEditing, setIsPasswordEditing] = useState(false);

  const { data: currentUserResponse } = useGetCurrentUser();
  const updateCurrentUserMutation = useUpdateCurrentUser();
  const updatePasswordMutation = useUpdatePassword();
  const user = currentUserResponse?.data?.user;

  const profileSchema = useMemo(() => profileSchemaFactory(t), [t]);
  const passwordSchema = useMemo(() => passwordSchemaFactory(t), [t]);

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
  const isVerified = Boolean(user?.isVerified);

  const guardVerifiedEdit = (): boolean => {
    if (isVerified) return true;
    toast.error(t("account.mustVerifyToEdit"));
    return false;
  };

  const handleToggleProfileEdit = () => {
    if (isProfileEditing) {
      setIsProfileEditing(false);
      setSelectedProfileImage(undefined);
      return;
    }
    if (!guardVerifiedEdit()) return;
    setIsProfileEditing(true);
  };

  const handleTogglePasswordEdit = () => {
    if (isPasswordEditing) {
      setIsPasswordEditing(false);
      passwordForm.reset();
      return;
    }
    if (!guardVerifiedEdit()) return;
    setIsPasswordEditing(true);
  };

  const onSubmitProfile = async (values: ProfileFormValues) => {
    if (!guardVerifiedEdit()) return;

    try {
      const response = await updateCurrentUserMutation.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        profileImage: selectedProfileImage,
      });

      toast.success(response.message || t("account.toastProfileUpdated"));
      setSelectedProfileImage(undefined);
      setIsProfileEditing(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("account.toastProfileFailed")));
    }
  };

  const onSubmitPassword = async (values: PasswordFormValues) => {
    if (!guardVerifiedEdit()) return;

    try {
      const response = await updatePasswordMutation.mutateAsync(values);
      toast.success(response.message || t("account.toastPasswordUpdated"));
      passwordForm.reset();
      setIsPasswordEditing(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("account.toastPasswordFailed")));
    }
  };

  return {
    t,
    user,
    isVerified,
    avatarFallback,
    profileImageSrc,
    selectedProfileImage,
    setSelectedProfileImage,
    isProfileEditing,
    isPasswordEditing,
    handleToggleProfileEdit,
    handleTogglePasswordEdit,
    profileForm,
    passwordForm,
    updateCurrentUserMutation,
    updatePasswordMutation,
    onSubmitProfile,
    onSubmitPassword,
  };
}

export default useAccountPage;
