import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useUpdateCurrentUser } from "@/features/authentication/useUpdateCurrentUser";
import { useUpdatePassword } from "@/features/authentication/useUpdatePassword";
import { useDeleteCurrentUser } from "@/features/authentication/useDeleteCurrentUser";
import { useResendVerification } from "@/features/authentication/useResendVerification";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Profile() {
  const { user } = useAuth();
  const updateUser = useUpdateCurrentUser();
  const updatePasswordMutation = useUpdatePassword();
  const deleteUser = useDeleteCurrentUser();
  const resendVerification = useResendVerification();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    profileImage: user?.profileImage ?? "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    newPasswordConfirm: "",
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        profileImage: user.profileImage ?? "",
      });
    }
  }, [user]);

  const handleProfileChange = (field: string, value: string) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setProfileForm((prev) => ({ ...prev, profileImage: result }));
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!profileForm.firstName.trim()) newErrors.firstName = "Le prénom est requis";
    if (!profileForm.lastName.trim()) newErrors.lastName = "Le nom est requis";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    updateUser.mutate({
      firstName: profileForm.firstName.trim(),
      lastName: profileForm.lastName.trim(),
      profileImage: profileForm.profileImage || undefined,
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.newPasswordConfirm) {
      setErrors((prev) => ({ ...prev, newPasswordConfirm: "Les mots de passe ne correspondent pas" }));
      return;
    }
    setErrors((prev) => ({ ...prev, newPasswordConfirm: undefined }));
    updatePasswordMutation.mutate(
      {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        newPasswordConfirm: passwordForm.newPasswordConfirm,
      },
      {
        onSuccess: () => setPasswordForm({ currentPassword: "", newPassword: "", newPasswordConfirm: "" }),
      }
    );
  };

  const initials = `${profileForm.firstName[0] || ""}${profileForm.lastName[0] || ""}`.toUpperCase();

  if (!user) {
    return (
      <div className="space-y-6 max-w-2xl">
        <p className="text-muted-foreground">Chargement du profil…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/">
          <ArrowLeft className="size-4" />
          Retour
        </Link>
      </Button>

      <header>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Mon profil
        </h1>
        <p className="text-muted-foreground mt-1">
          Modifiez vos informations personnelles
        </p>
      </header>

      {!user.isVerified && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Votre adresse email n&apos;est pas vérifiée.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            disabled={resendVerification.isPending}
            onClick={() => resendVerification.mutate({ email: user.email })}
          >
            {resendVerification.isPending ? "Envoi…" : "Renvoyer l'email de vérification"}
          </Button>
          {resendVerification.isSuccess && (
            <p className="mt-2 text-sm text-green-600">Email envoyé.</p>
          )}
          {resendVerification.isError && (
            <p className="mt-2 text-sm text-destructive">{resendVerification.error?.message}</p>
          )}
        </section>
      )}

      <form onSubmit={handleProfileSubmit} className="space-y-6">
        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Photo de profil</h3>
          <div className="flex items-center gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary text-2xl font-semibold">
              {profileForm.profileImage ? (
                <img
                  src={profileForm.profileImage}
                  alt="Photo de profil"
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm hover:bg-accent"
              >
                <Plus className="size-4" />
                {profileForm.profileImage ? "Changer" : "Ajouter"}
              </button>
              {profileForm.profileImage && (
                <button
                  type="button"
                  onClick={() => setProfileForm((prev) => ({ ...prev, profileImage: "" }))}
                  className="flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                >
                  <X className="size-4" />
                  Supprimer
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Informations personnelles</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">Prénom *</Label>
              <Input
                id="firstName"
                value={profileForm.firstName}
                onChange={(e) => handleProfileChange("firstName", e.target.value)}
                aria-invalid={!!errors.firstName}
              />
              {errors.firstName && (
                <p className="text-sm text-destructive" role="alert">{errors.firstName}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Nom *</Label>
              <Input
                id="lastName"
                value={profileForm.lastName}
                onChange={(e) => handleProfileChange("lastName", e.target.value)}
                aria-invalid={!!errors.lastName}
              />
              {errors.lastName && (
                <p className="text-sm text-destructive" role="alert">{errors.lastName}</p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user.email} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">L&apos;email ne peut pas être modifié ici.</p>
          </div>
          {updateUser.isError && (
            <p className="text-sm text-destructive">{updateUser.error?.message}</p>
          )}
          {updateUser.isSuccess && (
            <p className="text-sm text-green-600">Profil mis à jour.</p>
          )}
        </section>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link to="/">Annuler</Link>
          </Button>
          <Button type="submit" disabled={updateUser.isPending}>
            Enregistrer les modifications
          </Button>
        </div>
      </form>

      <section className="space-y-4 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Changer le mot de passe</h3>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Mot de passe actuel</Label>
            <Input
              id="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
              className="bg-muted/50 rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">Nouveau mot de passe</Label>
            <Input
              id="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
              className="bg-muted/50 rounded-lg"
              minLength={8}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPasswordConfirm">Confirmer le nouveau mot de passe</Label>
            <Input
              id="newPasswordConfirm"
              type="password"
              value={passwordForm.newPasswordConfirm}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPasswordConfirm: e.target.value }))}
              className="bg-muted/50 rounded-lg"
            />
            {errors.newPasswordConfirm && (
              <p className="text-sm text-destructive">{errors.newPasswordConfirm}</p>
            )}
          </div>
          {updatePasswordMutation.isError && (
            <p className="text-sm text-destructive">{updatePasswordMutation.error?.message}</p>
          )}
          {updatePasswordMutation.isSuccess && (
            <p className="text-sm text-green-600">Mot de passe mis à jour.</p>
          )}
          <Button type="submit" disabled={updatePasswordMutation.isPending}>
            Mettre à jour le mot de passe
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-destructive/50 bg-card p-6">
        <h3 className="font-semibold text-destructive">Zone de danger</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Supprimer définitivement votre compte et toutes vos données.
        </p>
        <Button
          type="button"
          variant="destructive"
          className="mt-4"
          onClick={() => setDeleteDialogOpen(true)}
        >
          Supprimer mon compte
        </Button>
        {deleteUser.isError && (
          <p className="mt-2 text-sm text-destructive">{deleteUser.error?.message}</p>
        )}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Supprimer le compte</DialogTitle>
              <DialogDescription>
                Cette action est irréversible. Toutes vos données seront supprimées.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Annuler
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteUser.isPending}
                onClick={() => deleteUser.mutate()}
              >
                {deleteUser.isPending ? "Suppression…" : "Supprimer mon compte"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}
