import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Search } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getArtisanVerificationRequests,
  reviewArtisanVerification,
  type AdminArtisan,
  type ArtisanVerificationStatus,
} from "@/services/api/artisans";
import { useAuthStore } from "@/stores/auth.store";

const STATUS_FILTERS: Array<{ label: string; value: ArtisanVerificationStatus }> = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const statusClasses: Record<ArtisanVerificationStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  approved: "border-emerald-300 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-300 bg-rose-50 text-rose-700",
};

const normalizeStatusLabel = (status: ArtisanVerificationStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);

function AdminArtisansPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [statusFilter, setStatusFilter] = useState<ArtisanVerificationStatus>("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  const searchValue = search.trim();

  const artisansQuery = useQuery({
    queryKey: ["admin", "artisans", statusFilter, page, searchValue],
    queryFn: () =>
      getArtisanVerificationRequests({
        status: statusFilter,
        page,
        limit: 10,
        search: searchValue || undefined,
        sort: "newest",
      }),
    enabled: user?.role === "admin",
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      artisanId,
      status,
      reviewNote,
    }: {
      artisanId: string;
      status: "approved" | "rejected";
      reviewNote?: string;
    }) => reviewArtisanVerification(artisanId, { status, reviewNote }),
    onSuccess: (response) => {
      setFeedback({ type: "success", text: response.message });
      void queryClient.invalidateQueries({ queryKey: ["admin", "artisans"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update artisan verification."
          : "Failed to update artisan verification.";

      setFeedback({ type: "error", text: message });
    },
  });

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  if (!user) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const artisans = artisansQuery.data?.data.artisans ?? [];
  const total = artisansQuery.data?.total ?? artisans.length;
  const totalPages = artisansQuery.data?.pages ?? 1;

  const handleApprove = (artisan: AdminArtisan) => {
    const artisanId = artisan.id ?? artisan._id;
    if (!artisanId) return;

    reviewMutation.mutate({ artisanId, status: "approved" });
  };

  const handleReject = (artisan: AdminArtisan) => {
    const artisanId = artisan.id ?? artisan._id;
    if (!artisanId) return;

    const note = window.prompt("Optional rejection note:", artisan.artisanVerificationReviewNote || "");
    if (note === null) return;

    reviewMutation.mutate({
      artisanId,
      status: "rejected",
      reviewNote: note.trim() || undefined,
    });
  };

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Artisans"
      subtitle="Review, approve, and manage artisan verification requests."
    >
      {feedback && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-rose-300 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <Card className="rounded-2xl border-border/70">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Artisan Verification Queue</CardTitle>
              <CardDescription>
                Focus on pending requests first, then audit approved or rejected profiles.
              </CardDescription>
            </div>
            <div className="text-sm text-muted-foreground">Total matching artisans: {total}</div>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => (
              <Button
                key={filter.value}
                type="button"
                variant={statusFilter === filter.value ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter(filter.value);
                  setPage(1);
                }}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, specialty, or location"
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          {artisansQuery.isPending ? (
            <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Loading artisans...
              </span>
            </div>
          ) : artisansQuery.isError ? (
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
                const isProcessing =
                  reviewMutation.isPending && reviewMutation.variables?.artisanId === artisanId;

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
                        <Button type="button" variant="outline" size="sm" asChild>
                          <a href={artisan.artisanVerificationDocumentUrl} target="_blank" rel="noreferrer">
                            View document
                          </a>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">No document uploaded</span>
                      )}

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleApprove(artisan)}
                        disabled={isProcessing || artisan.artisanVerificationStatus === "approved"}
                      >
                        {isProcessing && reviewMutation.variables?.status === "approved" && (
                          <LoaderCircle className="size-4 animate-spin" />
                        )}
                        Approve
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(artisan)}
                        disabled={isProcessing || artisan.artisanVerificationStatus === "rejected"}
                      >
                        {isProcessing && reviewMutation.variables?.status === "rejected" && (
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
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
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
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

export default AdminArtisansPage;
