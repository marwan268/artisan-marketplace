import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AdminArtisan } from "@/services/api/artisans";

interface ApproveArtisanModalProps {
  artisan: AdminArtisan | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function ApproveArtisanModal({
  artisan,
  isSubmitting,
  onCancel,
  onConfirm,
}: ApproveArtisanModalProps) {
  if (!artisan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-2xl">
        <h3 className="text-lg font-semibold">Approve artisan request?</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {artisan.firstName} {artisan.lastName} ({artisan.email})
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          This account will be allowed to access artisan dashboard features.
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
            Confirm approval
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ApproveArtisanModal;
