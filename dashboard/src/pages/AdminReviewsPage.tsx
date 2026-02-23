import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { REVIEW_PAGE_SIZE } from "@/features/admin/reviews/constants";
import DeleteReviewModal from "@/features/admin/reviews/components/DeleteReviewModal";
import ReviewDetailsModal from "@/features/admin/reviews/components/ReviewDetailsModal";
import ReviewsFeedback from "@/features/admin/reviews/components/ReviewsFeedback";
import ReviewsFilters from "@/features/admin/reviews/components/ReviewsFilters";
import ReviewsTable from "@/features/admin/reviews/components/ReviewsTable";
import {
  deleteAdminReview,
  getAdminReviews,
  type AdminReview,
} from "@/services/api/reviews";
import { useAuthStore } from "@/stores/auth.store";

const SEARCH_DEBOUNCE_MS = 350;

function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [artisanSearchInput, setArtisanSearchInput] = useState("");
  const [debouncedArtisanSearch, setDebouncedArtisanSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortFilter, setSortFilter] = useState("newest");
  const [viewModalReview, setViewModalReview] = useState<AdminReview | null>(null);
  const [deleteModalReview, setDeleteModalReview] = useState<AdminReview | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedSearch(searchInput.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedArtisanSearch(artisanSearchInput.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [artisanSearchInput]);

  const reviewsQuery = useQuery({
    queryKey: [
      "admin",
      "reviews",
      page,
      debouncedSearch,
      debouncedArtisanSearch,
      ratingFilter,
      sortFilter,
    ],
    queryFn: () =>
      getAdminReviews({
        page,
        limit: REVIEW_PAGE_SIZE,
        search: debouncedSearch || undefined,
        artisanSearch: debouncedArtisanSearch || undefined,
        rating: ratingFilter === "all" ? undefined : Number(ratingFilter),
        sort: sortFilter as "newest" | "oldest" | "rating_high" | "rating_low",
      }),
    enabled: user?.role === "admin",
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => deleteAdminReview(reviewId),
    onSuccess: (response) => {
      setFeedback({ type: "success", text: response.message || "Review deleted successfully." });
      setDeleteModalReview(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to delete review."
          : "Failed to delete review.";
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

  const reviews = reviewsQuery.data?.data.reviews ?? [];
  const total = reviewsQuery.data?.total ?? reviews.length;
  const totalPages = reviewsQuery.data?.pages ?? 1;
  const currentPage = Math.min(page, totalPages);

  const handleDeleteConfirm = async () => {
    if (!deleteModalReview) return;
    const reviewId = deleteModalReview.id ?? deleteModalReview._id;
    if (!reviewId) return;
    await deleteMutation.mutateAsync(reviewId);
  };

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Reviews"
      subtitle="Moderate marketplace reviews with filters and moderation actions."
    >
      <ReviewsFeedback feedback={feedback} />

      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <CardTitle>Review moderation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ReviewsFilters
            search={searchInput}
            artisanSearch={artisanSearchInput}
            rating={ratingFilter}
            sort={sortFilter}
            total={total}
            onSearchChange={(value) => {
              setSearchInput(value);
              setPage(1);
            }}
            onArtisanSearchChange={(value) => {
              setArtisanSearchInput(value);
              setPage(1);
            }}
            onRatingChange={(value) => {
              setRatingFilter(value);
              setPage(1);
            }}
            onSortChange={(value) => {
              setSortFilter(value);
              setPage(1);
            }}
          />

          <ReviewsTable
            reviews={reviews}
            isPending={reviewsQuery.isPending}
            isError={reviewsQuery.isError}
            viewingReviewId={viewModalReview?.id ?? viewModalReview?._id}
            deletingReviewId={deleteModalReview?.id ?? deleteModalReview?._id}
            onView={setViewModalReview}
            onDelete={setDeleteModalReview}
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage <= 1}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ReviewDetailsModal review={viewModalReview} onClose={() => setViewModalReview(null)} />

      <DeleteReviewModal
        review={deleteModalReview}
        isSubmitting={deleteMutation.isPending}
        onCancel={() => setDeleteModalReview(null)}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </DashboardShell>
  );
}

export default AdminReviewsPage;
