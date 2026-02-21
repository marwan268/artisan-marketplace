import { LoaderCircle } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import type { RejectArtisanFormValues } from "@/features/admin/artisans/constants";
import type { AdminArtisan } from "@/services/api/artisans";

interface RejectArtisanModalProps {
  artisan: AdminArtisan | null;
  form: UseFormReturn<RejectArtisanFormValues>;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: RejectArtisanFormValues) => Promise<void>;
}

function RejectArtisanModal({
  artisan,
  form,
  isSubmitting,
  onCancel,
  onSubmit,
}: RejectArtisanModalProps) {
  if (!artisan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-lg rounded-xl border bg-background p-5 shadow-2xl">
        <h3 className="text-lg font-semibold">Reject artisan request</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {artisan.firstName} {artisan.lastName} ({artisan.email})
        </p>

        <form className="mt-4 space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <label htmlFor="reject-note" className="text-sm font-medium">
              Rejection note
            </label>
            <textarea
              id="reject-note"
              rows={4}
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
              placeholder="Tell the artisan what to fix before reapplying."
              {...form.register("reviewNote")}
            />
            {form.formState.errors.reviewNote && (
              <p className="text-xs text-destructive">{form.formState.errors.reviewNote.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              Confirm rejection
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RejectArtisanModal;
