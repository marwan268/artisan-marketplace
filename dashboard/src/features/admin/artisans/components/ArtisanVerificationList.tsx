import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  formatDate,
  normalizeStatusLabel,
  statusClasses,
} from "@/features/admin/artisans/utils";
import type { AdminArtisan } from "@/services/api/artisans";

interface ArtisanVerificationListProps {
  artisans: AdminArtisan[];
  isPending: boolean;
  isError: boolean;
  processingArtisanId?: string;
  processingStatus?: "approved" | "rejected";
  page: number;
  totalPages: number;
  onApprove: (artisan: AdminArtisan) => void;
  onReject: (artisan: AdminArtisan) => void;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

function ArtisanVerificationList({
  artisans,
  isPending,
  isError,
  processingArtisanId,
  processingStatus,
  page,
  totalPages,
  onApprove,
  onReject,
  onPreviousPage,
  onNextPage,
}: ArtisanVerificationListProps) {
  return (
    <CardContent>
      {isPending ? (
        <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <LoaderCircle className="size-4 animate-spin" />
            Loading artisans...
          </span>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Failed to load artisan requests.
        </div>
      ) : artisans.length === 0 ? (
        <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
          No artisans found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {artisans.map((artisan) => {
            const artisanId = artisan.id ?? artisan._id;
            const isProcessing = processingArtisanId === artisanId;

            return (
              <div key={artisanId} className="rounded-xl border border-border/70 bg-muted/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {artisan.firstName} {artisan.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">{artisan.email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Submitted: {formatDate(artisan.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[artisan.artisanVerificationStatus]}`}
                  >
                    {normalizeStatusLabel(artisan.artisanVerificationStatus)}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2 xl:grid-cols-4">
                  <p>
                    Email verified: <span className="text-foreground">{artisan.isVerified ? "Yes" : "No"}</span>
                  </p>
                  <p>
                    Specialty: <span className="text-foreground">{artisan.specialty || "-"}</span>
                  </p>
                  <p>
                    Location: <span className="text-foreground">{artisan.location || "-"}</span>
                  </p>
                  <p>
                    Reviewed at: <span className="text-foreground">{formatDate(artisan.artisanVerificationReviewedAt)}</span>
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {artisan.artisanVerificationDocumentUrl ? (
                    <a
                      href={artisan.artisanVerificationDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      View document
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">No document uploaded</span>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onApprove(artisan)}
                    disabled={isProcessing || artisan.artisanVerificationStatus === "approved"}
                  >
                    {isProcessing && processingStatus === "approved" && (
                      <LoaderCircle className="size-4 animate-spin" />
                    )}
                    Approve
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onReject(artisan)}
                    disabled={isProcessing || artisan.artisanVerificationStatus === "rejected"}
                  >
                    {isProcessing && processingStatus === "rejected" && (
                      <LoaderCircle className="size-4 animate-spin" />
                    )}
                    Reject
                  </Button>
                </div>

                {artisan.artisanVerificationReviewNote && (
                  <p className="mt-2 rounded-md border bg-background px-3 py-2 text-xs text-muted-foreground">
                    Review note: {artisan.artisanVerificationReviewNote}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPreviousPage}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onNextPage}
              disabled={page >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </CardContent>
  );
}

export default ArtisanVerificationList;
