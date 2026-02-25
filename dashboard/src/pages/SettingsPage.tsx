import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import DashboardShell from "@/components/layout/DashboardShell";
import { PersonalInfoForm } from "@/features/profile/components/PersonalInfoForm";
import { ArtisanProfileForm } from "@/features/profile/components/ArtisanProfileForm";
import { PreferencesForm } from "@/features/profile/components/PreferencesForm";
import { SecurityForm } from "@/features/profile/components/SecurityForm";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

function SettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const currentUserQuery = useQuery({
    queryKey: ["auth", "current-user", token],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    staleTime: 30_000,
  });

  const fetchedUser = currentUserQuery.data?.data.user;

  useEffect(() => {
    if (fetchedUser) setAuth({ user: fetchedUser });
  }, [fetchedUser, setAuth]);

  const effectiveUser = fetchedUser ?? user;

  const role = effectiveUser?.role === "admin" ? "admin" as const : "artisan" as const;
  const fullName =
    `${effectiveUser?.firstName ?? ""} ${effectiveUser?.lastName ?? ""}`.trim() || "Marketplace User";

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  if (!effectiveUser) return null;

  const isArtisan = effectiveUser.role === "artisan";

  return (
    <DashboardShell role={role} userName={fullName} onLogout={logout}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">
            Manage your account information and preferences
          </p>
        </div>

        <PersonalInfoForm user={effectiveUser} />
        {isArtisan && <ArtisanProfileForm user={effectiveUser} />}
        <PreferencesForm user={effectiveUser} />
        <SecurityForm />
      </div>
    </DashboardShell>
  );
}

export default SettingsPage;
