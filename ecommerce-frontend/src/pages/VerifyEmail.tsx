import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResendVerification } from "@/features/accounts/api/use-resend-verification";
import { useVerifyEmail } from "@/features/accounts/api/use-verify-email";
import { getApiErrorMessage } from "@/services/api/errors";

function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useVerifyEmail(token);
  const resendVerificationMutation = useResendVerification();
  const [resendEmail, setResendEmail] = useState("");

  useEffect(() => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
      void queryClient.invalidateQueries({ queryKey: ["auth", "current-user"] });
    }
  }, [data, queryClient]);

  useEffect(() => {
    if (isError) {
      toast.error(getApiErrorMessage(error, "errors.generic"));
    }
  }, [isError, error]);

  const handleResendVerification = async () => {
    const email = resendEmail.trim();

    if (!email) {
      toast.error("Please enter your email to resend verification.");
      return;
    }

    try {
      const response = await resendVerificationMutation.mutateAsync({ email });
      toast.success(response.message || "Verification email sent.");
    } catch (resendError) {
      toast.error(getApiErrorMessage(resendError, "errors.verifyEmailLimitReached"));
    }
  };

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center px-4 py-10">
      <div className="w-full rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm sm:p-10">
        {isPending && (
          <>
            <h1 className="text-2xl font-semibold text-zinc-900">
              Verifying your email...
            </h1>
            <p className="mt-3 text-sm text-zinc-600">
              Please wait while we confirm your verification token.
            </p>
          </>
        )}

        {!isPending && !isError && (
          <>
            <h1 className="text-2xl font-semibold text-zinc-900">
              Email verified successfully
            </h1>
            <p className="mt-3 text-sm text-zinc-600">
              {data?.message || "Your account is now verified."}
            </p>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
              >
                Continue to Home
              </Link>
            </div>
          </>
        )}

        {!isPending && isError && (
          <>
            <h1 className="text-2xl font-semibold text-zinc-900">
              Verification failed
            </h1>
            <p className="mt-3 text-sm text-zinc-600">
              {getApiErrorMessage(error, "errors.invalidOrExpiredVerificationToken")}
            </p>
            <div className="mx-auto mt-5 flex w-full max-w-md flex-col gap-2 text-left">
              <label htmlFor="resend-email" className="text-sm font-medium text-zinc-800">
                Resend verification email
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="resend-email"
                  type="email"
                  placeholder="you@example.com"
                  value={resendEmail}
                  onChange={(event) => setResendEmail(event.target.value)}
                />
                <Button
                  type="button"
                  onClick={() => void handleResendVerification()}
                  disabled={resendVerificationMutation.isPending}
                >
                  {resendVerificationMutation.isPending
                    ? "Sending..."
                    : "Resend email"}
                </Button>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                to="/"
                className="inline-flex rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
              >
                Go Home
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default VerifyEmail;
