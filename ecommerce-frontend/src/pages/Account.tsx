import AccountHeader from "@/features/accounts/components/AccountHeader";
import AccountPasswordSection from "@/features/accounts/components/AccountPasswordSection";
import AccountProfileSection from "@/features/accounts/components/AccountProfileSection";
import useAccountPage from "@/features/accounts/hooks/use-account-page";

function Account() {
  const {
    user,
    isVerified,
    avatarFallback,
    profileImageSrc,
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
  } = useAccountPage();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <AccountHeader />

      <div className="mt-6 space-y-6">
        <AccountProfileSection
          user={user}
          isVerified={isVerified}
          isProfileEditing={isProfileEditing}
          avatarFallback={avatarFallback}
          profileImageSrc={profileImageSrc}
          profileForm={profileForm}
          onToggleEdit={handleToggleProfileEdit}
          onSubmitProfile={onSubmitProfile}
          setSelectedProfileImage={setSelectedProfileImage}
          isSaving={updateCurrentUserMutation.isPending}
        />

        <AccountPasswordSection
          isVerified={isVerified}
          isEditing={isPasswordEditing}
          onToggleEdit={handleTogglePasswordEdit}
          passwordForm={passwordForm}
          onSubmitPassword={onSubmitPassword}
          isUpdating={updatePasswordMutation.isPending}
        />
      </div>
    </main>
  );
}

export default Account;
