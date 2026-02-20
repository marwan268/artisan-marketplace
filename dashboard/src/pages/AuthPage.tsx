import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import type { AuthView } from "@/components/auth/auth.schemas";
import ForgotPasswordCard from "@/components/auth/ForgotPasswordCard";
import LoginCard from "@/components/auth/LoginCard";
import SignupCard from "@/components/auth/SignupCard";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth.store";

const parseView = (value: string | null): AuthView => {
  if (value === "signup" || value === "forgot-password") return value;
  return "login";
};

function AuthPage() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error">("success");

  const view = useMemo(() => parseView(searchParams.get("auth")), [searchParams]);
  const isApprovedArtisan =
    user?.role === "artisan" && user.artisanVerificationStatus === "approved";
  const isAllowedRole = user?.role === "admin" || isApprovedArtisan;

  useEffect(() => {
    if (isAllowedRole) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAllowedRole, navigate]);

  const setView = (next: AuthView) => {
    if (next === "login") {
      setSearchParams({}, { replace: true });
      return;
    }
    setSearchParams({ auth: next }, { replace: true });
  };

  const showSuccess = (message: string) => {
    setStatusType("success");
    setStatusMessage(message);
  };

  const showError = (message: string) => {
    setStatusType("error");
    setStatusMessage(message);
  };

  const logout = () => {
    clearAuth();
    showSuccess("Logged out.");
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted/30 p-4">
      <div className="w-full max-w-4xl">
        {statusMessage && (
          <div
            className={`mb-4 rounded-md border px-3 py-2 text-sm ${
              statusType === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-red-300 bg-red-50 text-red-800"
            }`}
          >
            {statusMessage}
          </div>
        )}

        {user && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border bg-background px-4 py-3 text-sm">
            <p className="text-muted-foreground">
              Logged in as{" "}
              <span className="font-semibold text-foreground">
                {user.firstName} {user.lastName}
              </span>{" "}
              ({user.email}) with role{" "}
              <span className="font-semibold text-foreground">{user.role}</span>.
            </p>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        )}

        {view === "login" ? (
          <LoginCard
            onGoToSignup={() => setView("signup")}
            onGoToForgotPassword={() => setView("forgot-password")}
            onLoginSuccess={showSuccess}
            onError={showError}
          />
        ) : view === "signup" ? (
          <SignupCard
            onGoToLogin={() => setView("login")}
            onSignupSuccess={(message) => {
              setView("login");
              showSuccess(message);
            }}
            onError={showError}
          />
        ) : (
          <ForgotPasswordCard
            onGoToLogin={() => setView("login")}
            onSuccess={showSuccess}
            onError={showError}
          />
        )}
      </div>
    </div>
  );
}

export default AuthPage;
