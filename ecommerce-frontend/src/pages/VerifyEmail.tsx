import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { useVerifyEmail } from "@/features/accounts/api/use-verify-email";
import { getApiErrorMessage } from "@/services/api/errors";

function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const { data, isPending, isError, error } = useVerifyEmail(token);

  useEffect(() => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
    }
  }, [data]);

  useEffect(() => {
    if (isError) {
      toast.error(getApiErrorMessage(error, "Failed to verify email."));
    }
  }, [isError, error]);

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
              {getApiErrorMessage(error, "Invalid or expired verification link.")}
            </p>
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
