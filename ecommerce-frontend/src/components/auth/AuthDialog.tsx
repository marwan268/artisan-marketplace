import * as React from "react";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { AuthView } from "@/components/auth/auth.schemas";
import SignupDialog from "@/components/auth/SignupDialog";
import LoginDialog from "@/components/auth/LoginDialog";
import ForgotPasswordDialog from "@/components/auth/ForgotPasswordDialog";
import ResetPasswordDialog from "@/components/auth/ResetPasswordDialog";

interface AuthDialogProps {
  buttonClassName?: string;
}

function AuthDialog({ buttonClassName }: AuthDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<AuthView>("signup");

  const closeDialog = () => {
    setOpen(false);
    setView("signup");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setView("signup");
        }
      }}
    >
      <DialogTrigger asChild>
        <button className={buttonClassName}>Get Started</button>
      </DialogTrigger>

      <DialogContent className="max-w-[96vw] border-0 bg-transparent p-0 shadow-none sm:max-w-lg">
        <DialogTitle className="sr-only">Authentication</DialogTitle>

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
            onGoToResetPassword={() => setView("reset-password")}
          />
        )}

        {view === "reset-password" && (
          <ResetPasswordDialog
            onGoToForgotPassword={() => setView("forgot-password")}
            onSuccess={closeDialog}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AuthDialog;
