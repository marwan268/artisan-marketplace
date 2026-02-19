import { useNavigate, useParams } from "react-router-dom";

import ResetPasswordDialog from "@/components/auth/ResetPasswordDialog";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

function ResetPasswordEntry() {
  const navigate = useNavigate();
  const { token = "" } = useParams();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          navigate("/", { replace: true });
        }
      }}
    >
      <DialogContent className="max-w-[96vw] border-0 bg-transparent p-0 shadow-none sm:max-w-4xl">
        <DialogTitle className="sr-only">Reset password</DialogTitle>
        <ResetPasswordDialog
          token={token}
          onCancel={() => navigate("/", { replace: true })}
          onRequestNewResetLink={() =>
            navigate("/?auth=forgot-password", { replace: true })
          }
          onSuccess={() => navigate("/", { replace: true })}
        />
      </DialogContent>
    </Dialog>
  );
}

export default ResetPasswordEntry;
