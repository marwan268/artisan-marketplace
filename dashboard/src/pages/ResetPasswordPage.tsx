import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ResetPasswordCard from "@/components/auth/ResetPasswordCard";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { token = "" } = useParams();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error">("success");

  const showSuccess = (message: string) => {
    setStatusType("success");
    setStatusMessage(message);
  };

  const showError = (message: string) => {
    setStatusType("error");
    setStatusMessage(message);
  };

  const goToLogin = () => {
    navigate("/", { replace: true });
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

        <ResetPasswordCard
          token={decodeURIComponent(token)}
          onGoToLogin={goToLogin}
          onSuccess={showSuccess}
          onError={showError}
        />
      </div>
    </div>
  );
}

export default ResetPasswordPage;
