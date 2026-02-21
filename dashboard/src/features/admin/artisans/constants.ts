import * as z from "zod";

import type { ArtisanVerificationStatus } from "@/services/api/artisans";

export const STATUS_FILTERS: Array<{ label: string; value: ArtisanVerificationStatus }> = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export const rejectArtisanSchema = z.object({
  reviewNote: z
    .string()
    .trim()
    .min(5, "Please provide a short reason (at least 5 characters).")
    .max(500, "Review note must be 500 characters or less."),
});

export type RejectArtisanFormValues = z.infer<typeof rejectArtisanSchema>;
