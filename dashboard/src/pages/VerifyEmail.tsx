import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useVerifyEmail } from "@/features/authentication/useVerifyEmail";

export function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const mutation = useVerifyEmail(token ?? "");

  useEffect(() => {
    if (token && !mutation.isSuccess && !mutation.isPending) {
      mutation.mutate();
    }
  }, [token]);

  if (!token) {
    return (
      <div className="min-h-svh flex items-center justify-center p-6 bg-background">
        <div className="text-center">
          <p className="text-destructive">Invalid verification link.</p>
          <Link to="/login" className="mt-4 inline-block text-primary underline">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  if (mutation.isPending) {
    return (
      <div className="min-h-svh flex items-center justify-center p-6 bg-background">
        <p className="text-muted-foreground">Verifying your email…</p>
      </div>
    );
  }

  if (mutation.isError) {
    return (
      <div className="min-h-svh flex items-center justify-center p-6 bg-background">
        <div className="text-center">
          <p className="text-destructive">{mutation.error?.message ?? "Verification failed."}</p>
          <Link to="/login" className="mt-4 inline-block text-primary underline">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-6 bg-background">
      <div className="text-center">
        <p className="text-green-600 font-medium">Email verified successfully.</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
