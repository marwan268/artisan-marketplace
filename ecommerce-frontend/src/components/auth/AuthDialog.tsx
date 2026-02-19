import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { AuthView } from "@/components/auth/auth.schemas";
import SignupDialog from "@/components/auth/SignupDialog";
import LoginDialog from "@/components/auth/LoginDialog";
import ForgotPasswordDialog from "@/components/auth/ForgotPasswordDialog";

interface AuthDialogProps {
  buttonClassName?: string;
}

function AuthDialog({ buttonClassName }: AuthDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<AuthView>("login");
  const location = useLocation();
  const navigate = useNavigate();

  const clearAuthQuery = React.useCallback(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has("auth")) return;
    params.delete("auth");
    const nextSearch = params.toString();
    navigate(
      {
        pathname: location.pathname,
        search: nextSearch ? `?${nextSearch}` : "",
      },
      { replace: true },
    );
  }, [location.pathname, location.search, navigate]);

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const auth = params.get("auth");
    if (auth === "login" || auth === "signup" || auth === "forgot-password") {
      setView(auth);
      setOpen(true);
    }
  }, [location.search]);

  const closeDialog = () => {
    setOpen(false);
    setView("login");
    clearAuthQuery();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setView("login");
          clearAuthQuery();
        }
      }}
    >
      <DialogTrigger asChild>
        <button className={buttonClassName}>{t("auth.getStarted")}</button>
      </DialogTrigger>

      <DialogContent className="max-w-[96vw] border-0 bg-transparent p-0 shadow-none sm:max-w-4xl">
        <DialogTitle className="sr-only">{t("auth.authentication")}</DialogTitle>

        {view === "signup" && (
          <SignupDialog
            onGoToLogin={() => setView("login")}
            onSuccess={closeDialog}
          />
        )}

        {view === "login" && (
          <LoginDialog
            onGoToSignup={() => setView("signup")}
            onGoToForgotPassword={() => setView("forgot-password")}
            onSuccess={closeDialog}
          />
        )}

        {view === "forgot-password" && (
          <ForgotPasswordDialog
            onGoToLogin={() => setView("login")}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AuthDialog;
