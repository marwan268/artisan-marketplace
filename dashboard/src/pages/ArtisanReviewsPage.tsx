import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetArtisanProducts } from "@/features/products/api/use-get-artisan-products";
import { useProductReviews } from "@/features/reviews/api/use-product-reviews";
import { useReplyToReview } from "@/features/reviews/api/use-reply-to-review";
import type { Product } from "@/services/api/products";
import type { Review, ReviewReply } from "@/services/api/reviews";
import { getCurrentUser } from "@/services/api/auth";
import { useAuthStore } from "@/stores/auth.store";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import { cn } from "@/lib/utils";

function formatShortDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  }).format(date);
}

function getReviewUserName(review: Review | ReviewReply) {
  const user = (review as Review).user ?? (review as ReviewReply).user;
  if (!user) return "Customer";
  if (typeof user === "string") return "Customer";
  const full = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return full || "Customer";
}

function ArtisanReviewsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  const currentUserQuery = useQuery({
    queryKey: ["auth", "current-user", token],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const effectiveUser = currentUserQuery.data?.data.user ?? user;
  const role: OverviewRole = effectiveUser?.role === "admin" ? "admin" : "artisan";
  const fullName =
    `${effectiveUser?.firstName ?? ""} ${effectiveUser?.lastName ?? ""}`.trim() ||
    "Marketplace User";
  const fetchedUser = currentUserQuery.data?.data.user;

  useEffect(() => {
    if (!fetchedUser) return;
    const currentUserId = user?.id ?? user?._id;
    const fetchedUserId = fetchedUser.id ?? fetchedUser._id;
    const hasUserChanged =
      currentUserId !== fetchedUserId ||
      user?.firstName !== fetchedUser.firstName ||
      user?.lastName !== fetchedUser.lastName ||
      user?.email !== fetchedUser.email ||
      user?.role !== fetchedUser.role;
    if (hasUserChanged) {
      setAuth({ user: fetchedUser });
    }
  }, [fetchedUser, setAuth, user]);

  const { data, isLoading, isError, error } = useGetArtisanProducts({
    limit: 100,
    sort: "-createdAt",
  });

  const products = data?.data?.products ?? [];

  return (
    <DashboardShell
      role={role}
      userName={fullName}
      onLogout={logout}
      title="Reviews"
      subtitle="See what customers are saying about your products and reply as an artisan."
    >
      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <CardTitle>Product reviews</CardTitle>
          <CardDescription>
            {products.length === 0
              ? "You do not have any products yet. Add a product to start receiving reviews."
              : "Browse reviews for your products and respond to customers directly from your dashboard."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your products…</p>
          ) : isError ? (
            <p className="text-sm text-rose-700">
              {error && typeof error === "object" && "message" in error
                ? String((error as { message: string }).message)
                : "Failed to load your products."}
            </p>
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No products found. Once you add products and customers start reviewing them, their
              feedback will appear here.
            </p>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <ProductReviewsPanel key={product._id ?? product.id} product={product} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

function ProductReviewsPanel({ product }: { product: Product }) {
  const productId = product._id ?? product.id;
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unreplied">("all");
  const { data, isLoading } = useProductReviews(productId, open);

  const reviews = data?.data?.reviews ?? [];
  const stats = data?.data?.statistics;

  const averageRating = stats?.averageRating ?? null;
  const totalReviews = stats?.totalReviews ?? reviews.length;

  return (
    <div className="rounded-xl border border-border/70 bg-card/40">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{product.name}</span>
            {totalReviews > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {averageRating ? averageRating.toFixed(1) : "—"} · {totalReviews} review
                {totalReviews === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Click to {open ? "hide" : "view"} reviews for this product.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MessageCircle className="h-4 w-4" />
          {open ? "Hide" : "View"} reviews
        </div>
      </button>

      {open && (
        <div className="border-t border-border/70 px-4 py-3">
          {isLoading ? (
            <p className="text-xs text-muted-foreground">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              This product has no reviews yet. Once customers leave feedback, you will see it here.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                <span>
                  Showing{" "}
                  {filter === "all"
                    ? "all reviews"
                    : `${reviews.filter((r) => !r.replies || r.replies.length === 0).length} unreplied review(s)`}{" "}
                  for this product.
                </span>
                <div className="inline-flex gap-1 rounded-full border border-border/70 bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={cn(
                      "rounded-full px-2 py-0.5",
                      filter === "all" && "bg-primary text-primary-foreground",
                    )}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("unreplied")}
                    className={cn(
                      "rounded-full px-2 py-0.5",
                      filter === "unreplied" && "bg-primary text-primary-foreground",
                    )}
                  >
                    Unreplied
                  </button>
                </div>
              </div>

              {reviews
                .filter((review) =>
                  filter === "unreplied" ? !review.replies || review.replies.length === 0 : true,
                )
                .map((review) => (
                <ReviewItem key={review._id} review={review} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReviewItem({ review }: { review: Review }) {
  const replyMutation = useReplyToReview();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [comment, setComment] = useState("");

  const hasReplies = Array.isArray(review.replies) && review.replies.length > 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const reviewId = review._id ?? review.id;
    if (!reviewId) {
      // If for some reason the review has no id, do not call the API
      return;
    }
    if (!comment.trim()) return;
    replyMutation.mutate(
      { id: reviewId, comment: comment.trim() },
      {
        onSuccess: () => {
          setComment("");
          setShowReplyForm(false);
        },
      },
    );
  };

  const customerName = getReviewUserName(review);

  return (
    <div className="rounded-lg border border-border/60 bg-background/60 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{customerName}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {review.rating.toFixed(1)}
            </span>
          </div>
          {review.comment && (
            <p className="text-sm text-foreground whitespace-pre-line">{review.comment}</p>
          )}
          <p className="text-[11px] text-muted-foreground">
            {review.isVerifiedPurchase && "Verified purchase · "}
            {formatShortDate(review.createdAt)}
          </p>
        </div>
      </div>

      {hasReplies && (
        <div className="mt-3 space-y-2 border-l border-border/60 pl-3">
          {review.replies?.map((reply, index) => (
            <div key={index} className="space-y-1">
              <p className="text-xs font-medium text-foreground">
                {getReviewUserName(reply)}{" "}
                <span className="text-[11px] font-normal text-muted-foreground">
                  {formatShortDate(reply.createdAt)}
                </span>
              </p>
              <p className="text-xs text-foreground whitespace-pre-line">{reply.comment}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="h-7 px-2 text-xs"
          onClick={() => setShowReplyForm((prev) => !prev)}
        >
          {showReplyForm ? "Cancel reply" : hasReplies ? "Reply again" : "Reply as artisan"}
        </Button>
      </div>

      {showReplyForm && (
        <form onSubmit={handleSubmit} className="mt-2 space-y-2">
          <textarea
            rows={2}
            placeholder="Write a professional, friendly reply to this customer…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowReplyForm(false);
                setComment("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={replyMutation.isPending || !comment.trim()}
            >
              {replyMutation.isPending ? "Sending…" : "Send reply"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default ArtisanReviewsPage;

