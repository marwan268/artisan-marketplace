import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

interface OverviewBannerProps {
  message: string | null;
  showResendAction: boolean;
  isResending: boolean;
  resendMessage: string | null;
  resendState: "success" | "error" | null;
  onResend: () => void;
}

function OverviewBanner({
  message,
  showResendAction,
  isResending,
  resendMessage,
  resendState,
  onResend,
}: OverviewBannerProps) {
  if (!message) return null;

  return (
    <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p>{message}</p>
        {showResendAction && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onResend}
            disabled={isResending}
            className="border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
          >
            {isResending && <LoaderCircle className="size-4 animate-spin" />}
            Resend verify email
          </Button>
        )}
      </div>

      {resendMessage && (
        <p
          className={`mt-2 text-xs ${
            resendState === "success" ? "text-emerald-700" : "text-rose-700"
          }`}
        >
          {resendMessage}
        </p>
      )}
    </div>
  );
}

export default OverviewBanner;
