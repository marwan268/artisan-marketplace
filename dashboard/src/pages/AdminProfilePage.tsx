import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Camera, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  passwordSchema,
  profileSchema,
  type PasswordFormValues,
  type ProfileFormValues,
} from "@/features/admin/profile/constants";
import { updatePassword } from "@/services/api/auth";
import { updateCurrentUser } from "@/services/api/users";
import { useAuthStore } from "@/stores/auth.store";

function AdminProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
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
    profileForm.reset({
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
    });
    setImagePreview(null);
    setSelectedImage(null);
  }, [profileForm, user?.firstName, user?.lastName]);

  useEffect(() => {
    if (!selectedImage) return;
    const url = URL.createObjectURL(selectedImage);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const updateProfileMutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      updateCurrentUser({
        firstName: values.firstName,
        lastName: values.lastName,
      }),
    onSuccess: (response) => {
      setAuth({ user: response.data.user });
      setProfileFeedback({ type: "success", text: response.message || "Profile updated successfully." });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update profile."
          : "Failed to update profile.";
      setProfileFeedback({ type: "error", text: message });
    },
  });

  const updateImageMutation = useMutation({
    mutationFn: (file: File) =>
      updateCurrentUser({
        profileImage: file,
      }),
    onSuccess: (response) => {
      setAuth({ user: response.data.user });
      setProfileFeedback({
        type: "success",
        text: response.message || "Profile image updated successfully.",
      });
      setSelectedImage(null);
      setImagePreview(null);
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update profile image."
          : "Failed to update profile image.";
      setProfileFeedback({ type: "error", text: message });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: (values: PasswordFormValues) => updatePassword(values),
    onSuccess: (response) => {
      if (response.token) {
        setAuth({ token: response.token });
      }
      setPasswordFeedback({
        type: "success",
        text: response.message || "Password updated successfully.",
      });
      passwordForm.reset();
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update password."
          : "Failed to update password.";
      setPasswordFeedback({ type: "error", text: message });
    },
  });

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  if (!user) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const displayedImage = imagePreview || user.profileImage;
  const initials = useMemo(() => {
    const first = user.firstName?.[0] ?? "A";
    const last = user.lastName?.[0] ?? "D";
    return `${first}${last}`.toUpperCase();
  }, [user.firstName, user.lastName]);

  const onSubmitProfile = async (values: ProfileFormValues) => {
    setProfileFeedback(null);
    await updateProfileMutation.mutateAsync(values);
  };

  const onSubmitPassword = async (values: PasswordFormValues) => {
    setPasswordFeedback(null);
    await updatePasswordMutation.mutateAsync(values);
  };

  const onSubmitImage = async () => {
    if (!selectedImage) return;
    setProfileFeedback(null);
    await updateImageMutation.mutateAsync(selectedImage);
  };

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Profile"
      subtitle="Update your admin account details and security settings."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/70 lg:col-span-1">
          <CardHeader>
            <CardTitle>Profile picture</CardTitle>
            <CardDescription>Upload a new profile image.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt="Admin profile"
                  className="h-28 w-28 rounded-full border object-cover"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border bg-muted text-xl font-semibold text-muted-foreground">
                  {initials}
                </div>
              )}
            </div>

            <label className="block space-y-2 text-sm">
              <span className="text-muted-foreground">Image file (jpg, png, webp)</span>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setSelectedImage(file);
                  }}
                />
                <Camera className="size-4 text-muted-foreground" />
              </div>
            </label>

            <Button
              type="button"
              className="w-full"
              onClick={() => void onSubmitImage()}
              disabled={!selectedImage || updateImageMutation.isPending}
            >
              {updateImageMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
              Update image
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <CardTitle>Account information</CardTitle>
              <CardDescription>Change your name and save profile image updates.</CardDescription>
            </CardHeader>
            <CardContent>
              {profileFeedback && (
                <div
                  className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                    profileFeedback.type === "success"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-rose-300 bg-rose-50 text-rose-700"
                  }`}
                >
                  {profileFeedback.text}
                </div>
              )}

              <form className="space-y-4" onSubmit={profileForm.handleSubmit(onSubmitProfile)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">First name</label>
                    <Input {...profileForm.register("firstName")} />
                    {profileForm.formState.errors.firstName && (
                      <p className="text-xs text-rose-700">{profileForm.formState.errors.firstName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Last name</label>
                    <Input {...profileForm.register("lastName")} />
                    {profileForm.formState.errors.lastName && (
                      <p className="text-xs text-rose-700">{profileForm.formState.errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input value={user.email} disabled />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={updateProfileMutation.isPending}>
                    {updateProfileMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
                    Save profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>Update your password for account security.</CardDescription>
            </CardHeader>
            <CardContent>
              {passwordFeedback && (
                <div
                  className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                    passwordFeedback.type === "success"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-rose-300 bg-rose-50 text-rose-700"
                  }`}
                >
                  {passwordFeedback.text}
                </div>
              )}

              <form className="space-y-4" onSubmit={passwordForm.handleSubmit(onSubmitPassword)}>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current password</label>
                  <Input type="password" {...passwordForm.register("currentPassword")} />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-xs text-rose-700">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New password</label>
                    <Input type="password" {...passwordForm.register("newPassword")} />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="text-xs text-rose-700">
                        {passwordForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm new password</label>
                    <Input type="password" {...passwordForm.register("newPasswordConfirm")} />
                    {passwordForm.formState.errors.newPasswordConfirm && (
                      <p className="text-xs text-rose-700">
                        {passwordForm.formState.errors.newPasswordConfirm.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={updatePasswordMutation.isPending}>
                    {updatePasswordMutation.isPending && (
                      <LoaderCircle className="size-4 animate-spin" />
                    )}
                    Update password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}

export default AdminProfilePage;
