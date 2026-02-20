import { LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  resendVerificationEmail,
  verifyEmail,
  type AuthResponse,
} from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";

type VerifyState = "loading" | "success" | "error";

const verificationRequestCache = new Map<string, Promise<AuthResponse>>();

const verifyEmailOnce = (token: string) => {
  const existing = verificationRequestCache.get(token);
  if (existing) return existing;

  const request = verifyEmail(token).catch((error) => {
    // Allow retry if request fails for transient reasons.
    verificationRequestCache.delete(token);
    throw error;
  });

  verificationRequestCache.set(token, request);
  return request;
};

function VerifyEmailPage() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const userEmail = useAuthStore((state) => state.user?.email);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [state, setState] = useState<VerifyState>("loading");
  const [message, setMessage] = useState("Verifying your email...");
  const [resendEmail, setResendEmail] = useState(userEmail ?? "");
  const [resendState, setResendState] = useState<"idle" | "pending" | "success" | "error">(
    "idle",
  );
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const decodedToken = useMemo(() => decodeURIComponent(token), [token]);

  useEffect(() => {
    const run = async () => {
      if (!decodedToken) {
        setState("error");
        setMessage("Missing verification token.");
        return;
      }

      try {
        const response = await verifyEmailOnce(decodedToken);
        if (response.token || response.data?.user) {
          setAuth({
            token: response.token,
            user: response.data?.user,
          });
        }
        setState("success");
        setMessage(response.message || "Email verified successfully. Redirecting...");
        navigate("/dashboard", { replace: true });
      } catch (error: unknown) {
        const fallback = "Failed to verify email. The link may be invalid or expired.";
        const apiMessage =
          error && typeof error === "object" && "response" in error
            ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;

        setState("error");
        setMessage(apiMessage || fallback);
      }
    };

    void run();
  }, [decodedToken]);

  useEffect(() => {
    if (!resendEmail && userEmail) {
      setResendEmail(userEmail);
    }
  }, [resendEmail, userEmail]);

  const handleResendVerification = async () => {
    const email = resendEmail.trim();
    if (!email) {
      setResendState("error");
      setResendMessage("Please enter your email to resend the verification link.");
      return;
    }

    try {
      setResendState("pending");
      setResendMessage(null);
      const response = await resendVerificationEmail({ email });
      setResendState("success");
      setResendMessage(response.message || "Verification email sent.");
    } catch (error: unknown) {
      const fallback = "Failed to resend verification email.";
      const apiMessage =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setResendState("error");
      setResendMessage(apiMessage || fallback);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-lg rounded-xl border bg-background p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Email verification</h1>

        <div className="mt-3 rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          {state === "loading" ? (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="size-4 animate-spin" />
              {message}
            </span>
          ) : (
            <span>{message}</span>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <Button onClick={() => navigate("/", { replace: true })}>Go to login</Button>
        </div>

        {state === "error" && (
          <div className="mt-4 space-y-3 rounded-md border bg-muted/30 p-3">
            <label htmlFor="resend-email" className="text-sm font-medium">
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
                onClick={handleResendVerification}
                disabled={resendState === "pending"}
              >
                {resendState === "pending" && <LoaderCircle className="size-4 animate-spin" />}
                Resend verify email
              </Button>
            </div>
            {resendMessage && (
              <p
                className={`text-xs ${
                  resendState === "success" ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {resendMessage}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default VerifyEmailPage;
