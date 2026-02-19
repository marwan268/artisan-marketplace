import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import ProfilePreferencesSection from "@/features/settings/components/ProfilePreferencesSection";
import SecuritySection from "@/features/settings/components/SecuritySection";
import VerificationSection from "@/features/settings/components/VerificationSection";
import NotificationsSection from "@/features/settings/components/NotificationsSection";
import AddressBookSection from "@/features/settings/components/AddressBookSection";
import AppearanceSection from "@/features/settings/components/AppearanceSection";
import PrivacySection from "@/features/settings/components/PrivacySection";

function Settings() {
  const { data: currentUserResponse, isPending } = useGetCurrentUser();
  const user = currentUserResponse?.data?.user;

  if (isPending) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">Loading settings...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">Unable to load user settings.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-semibold text-foreground">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Edit one section at a time without scrolling through long forms.
      </p>

      <div className="mt-6 grid gap-6">
        <ProfilePreferencesSection user={user} />
        <SecuritySection />
        <VerificationSection user={user} />
        <NotificationsSection />
        <AddressBookSection />
        <AppearanceSection />
        <PrivacySection />
      </div>
    </main>
  );
}

export default Settings;
