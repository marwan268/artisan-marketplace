import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/card";
import ApproveArtisanModal from "@/features/admin/artisans/components/ApproveArtisanModal";
import ArtisanVerificationFilters from "@/features/admin/artisans/components/ArtisanVerificationFilters";
import ArtisanVerificationList from "@/features/admin/artisans/components/ArtisanVerificationList";
import ArtisansFeedback from "@/features/admin/artisans/components/ArtisansFeedback";
import RejectArtisanModal from "@/features/admin/artisans/components/RejectArtisanModal";
import {
  rejectArtisanSchema,
  type RejectArtisanFormValues,
  STATUS_FILTERS,
} from "@/features/admin/artisans/constants";
import {
  getArtisanVerificationRequests,
  reviewArtisanVerification,
  type AdminArtisan,
  type ArtisanVerificationStatus,
} from "@/services/api/artisans";
import { useAuthStore } from "@/stores/auth.store";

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
  const [approveModalArtisan, setApproveModalArtisan] = useState<AdminArtisan | null>(null);
  const [rejectModalArtisan, setRejectModalArtisan] = useState<AdminArtisan | null>(null);

  const rejectForm = useForm<RejectArtisanFormValues>({
    resolver: zodResolver(rejectArtisanSchema),
    defaultValues: {
      reviewNote: "",
    },
  });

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

  const statusCountsQuery = useQuery({
    queryKey: ["admin", "artisans", "counts", searchValue],
    queryFn: async () => {
      const responses = await Promise.all(
        STATUS_FILTERS.map((filter) =>
          getArtisanVerificationRequests({
            status: filter.value,
            page: 1,
            limit: 1,
            search: searchValue || undefined,
            sort: "newest",
          }),
        ),
      );

      return {
        pending: responses[0]?.total ?? responses[0]?.results ?? 0,
        approved: responses[1]?.total ?? responses[1]?.results ?? 0,
        rejected: responses[2]?.total ?? responses[2]?.results ?? 0,
      } satisfies Record<ArtisanVerificationStatus, number>;
    },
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
  const statusCounts = statusCountsQuery.data;

  const openApproveModal = (artisan: AdminArtisan) => {
    setApproveModalArtisan(artisan);
  };

  const closeApproveModal = () => {
    if (reviewMutation.isPending) return;
    setApproveModalArtisan(null);
  };

  const confirmApprove = async () => {
    if (!approveModalArtisan) return;

    const artisanId = approveModalArtisan.id ?? approveModalArtisan._id;
    if (!artisanId) return;

    await reviewMutation.mutateAsync({ artisanId, status: "approved" });
    closeApproveModal();
  };

  const openRejectModal = (artisan: AdminArtisan) => {
    setRejectModalArtisan(artisan);
    rejectForm.reset({
      reviewNote: artisan.artisanVerificationReviewNote || "",
    });
  };

  const closeRejectModal = () => {
    if (reviewMutation.isPending) return;
    setRejectModalArtisan(null);
    rejectForm.reset({ reviewNote: "" });
  };

  const handleRejectSubmit = async (values: RejectArtisanFormValues) => {
    if (!rejectModalArtisan) return;

    const artisanId = rejectModalArtisan.id ?? rejectModalArtisan._id;
    if (!artisanId) return;

    await reviewMutation.mutateAsync({
      artisanId,
      status: "rejected",
      reviewNote: values.reviewNote,
    });

    closeRejectModal();
  };

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Artisans"
      subtitle="Review, approve, and manage artisan verification requests."
    >
      <ArtisansFeedback feedback={feedback} />

      <Card className="rounded-2xl border-border/70">
        <ArtisanVerificationFilters
          statusFilter={statusFilter}
          onStatusChange={(status) => {
            setStatusFilter(status);
            setPage(1);
          }}
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          total={total}
          statusCountsPending={statusCountsQuery.isPending}
          statusCounts={statusCounts}
        />
        <ArtisanVerificationList
          artisans={artisans}
          isPending={artisansQuery.isPending}
          isError={artisansQuery.isError}
          processingArtisanId={reviewMutation.variables?.artisanId}
          processingStatus={reviewMutation.variables?.status}
          page={page}
          totalPages={totalPages}
          onApprove={openApproveModal}
          onReject={openRejectModal}
          onPreviousPage={() => setPage((prev) => Math.max(prev - 1, 1))}
          onNextPage={() => setPage((prev) => Math.min(prev + 1, totalPages))}
        />
      </Card>

      <ApproveArtisanModal
        artisan={approveModalArtisan}
        isSubmitting={reviewMutation.isPending}
        onCancel={closeApproveModal}
        onConfirm={() => void confirmApprove()}
      />

      <RejectArtisanModal
        artisan={rejectModalArtisan}
        form={rejectForm}
        isSubmitting={reviewMutation.isPending}
        onCancel={closeRejectModal}
        onSubmit={handleRejectSubmit}
      />
    </DashboardShell>
  );
}

export default AdminArtisansPage;
