import { Activity, FolderKanban, Package, ShoppingCart, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import OverviewBanner from "@/features/admin/overview/components/OverviewBanner";
import OverviewSnapshotCard from "@/features/admin/overview/components/OverviewSnapshotCard";
import RecentOrdersCard from "@/features/admin/overview/components/RecentOrdersCard";
import OverviewStatsGrid from "@/features/admin/overview/components/OverviewStatsGrid";
import {
  extractErrorMessage,
  formatAmount,
  formatCount,
  type StatItem,
} from "@/features/admin/overview/utils";
import { useOverviewData, type OverviewRole } from "@/features/overview/api/use-overview-data";
import { getCurrentUser, resendVerificationEmail } from "@/services/api/auth";
import type { OverviewOrder } from "@/services/api/overview";
import { useAuthStore } from "@/stores/auth.store";

const VERIFICATION_REQUIRED_MESSAGE = "Please verify your email address to access this resource.";

function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [resendVerificationMessage, setResendVerificationMessage] = useState<string | null>(null);
  const [resendVerificationState, setResendVerificationState] = useState<
    "success" | "error" | null
  >(null);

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
  const isUnverifiedArtisan =
    effectiveUser?.role === "artisan" && effectiveUser.isVerified === false;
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
      user?.role !== fetchedUser.role ||
      user?.isVerified !== fetchedUser.isVerified ||
      user?.artisanVerificationStatus !== fetchedUser.artisanVerificationStatus;

    if (hasUserChanged) {
      setAuth({ user: fetchedUser });
    }
  }, [fetchedUser, setAuth, user]);

  const {
    adminOrdersQuery,
    adminProductsQuery,
    adminUsersQuery,
    categoriesQuery,
    sellerOrdersQuery,
    sellerProductsQuery,
  } = useOverviewData(role, { enableProtectedQueries: !isUnverifiedArtisan });

  const categoriesCount =
    categoriesQuery.data?.results ?? categoriesQuery.data?.data.categories.length ?? null;

  const adminOrders = adminOrdersQuery.data?.data.orders ?? [];
  const sellerOrders = sellerOrdersQuery.data?.data.orders ?? [];

  const recentOrders = role === "admin" ? adminOrders : sellerOrders;

  const adminUsers = adminUsersQuery.data?.data.users ?? [];
  const artisanUsersCount = adminUsers.filter((entry) => entry.role === "artisan").length;

  const totalOrdersCount =
    role === "admin"
      ? (adminOrdersQuery.data?.total ?? adminOrdersQuery.data?.results ?? adminOrders.length)
      : (sellerOrdersQuery.data?.results ?? sellerOrders.length);

  const totalListingsCount =
    role === "admin"
      ? (adminProductsQuery.data?.total ?? adminProductsQuery.data?.results ?? null)
      : (sellerProductsQuery.data?.total ?? sellerProductsQuery.data?.results ?? null);

  const sellerRevenue = sellerOrders.reduce((sum, order) => sum + (order.totalPrice ?? 0), 0);
  const sellerPendingOrders = sellerOrders.filter((order) => order.status === "pending").length;

  const statusOrder: Array<OverviewOrder["status"]> = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const sellerStatusBreakdown = statusOrder.map((status) => ({
    status,
    count: sellerOrders.filter((order) => order.status === status).length,
  }));

  const usersByRole = {
    admin: adminUsers.filter((entry) => entry.role === "admin").length,
    artisan: adminUsers.filter((entry) => entry.role === "artisan").length,
    user: adminUsers.filter((entry) => entry.role === "user").length,
  };

  const statItems: StatItem[] =
    role === "admin"
      ? [
          {
            title: "Total orders",
            value: formatCount(totalOrdersCount),
            description: "Across all artisans",
            icon: ShoppingCart,
          },
          {
            title: "Active listings",
            value: formatCount(totalListingsCount),
            description: "Published marketplace products",
            icon: Package,
          },
          {
            title: "Registered artisans",
            value: formatCount(artisanUsersCount),
            description: "Seller accounts",
            icon: Users,
          },
          {
            title: "Categories",
            value: formatCount(categoriesCount),
            description: "Available marketplace groups",
            icon: FolderKanban,
          },
        ]
      : [
          {
            title: "Total orders",
            value: formatCount(totalOrdersCount),
            description: "Orders received",
            icon: ShoppingCart,
          },
          {
            title: "Active listings",
            value: formatCount(totalListingsCount),
            description: "Products in your catalog",
            icon: Package,
          },
          {
            title: "Total sales value",
            value: formatAmount(sellerRevenue),
            description: "Combined order value",
            icon: Activity,
          },
          {
            title: "Pending orders",
            value: formatCount(sellerPendingOrders),
            description: "Need your follow-up",
            icon: Users,
          },
        ];

  const activeQueries =
    role === "admin"
      ? [adminOrdersQuery, adminProductsQuery, adminUsersQuery, categoriesQuery]
      : [sellerOrdersQuery, sellerProductsQuery, categoriesQuery];

  const overviewError = activeQueries.find((query) => query.isError)?.error;
  const overviewErrorMessage = overviewError ? extractErrorMessage(overviewError) : null;
  const bannerMessage = isUnverifiedArtisan ? VERIFICATION_REQUIRED_MESSAGE : overviewErrorMessage;
  const showResendVerificationAction = Boolean(
    isUnverifiedArtisan ||
      (bannerMessage && bannerMessage.toLowerCase().includes("verify your email")),
  );

  const handleResendVerification = async () => {
    if (!effectiveUser?.email) {
      setResendVerificationState("error");
      setResendVerificationMessage("Your account email is missing.");
      return;
    }

    try {
      setIsResendingVerification(true);
      setResendVerificationState(null);
      setResendVerificationMessage(null);

      const response = await resendVerificationEmail({ email: effectiveUser.email });
      setResendVerificationState("success");
      setResendVerificationMessage(response.message || "Verification email sent.");
    } catch (error: unknown) {
      const fallback = "Failed to resend verification email.";
      const apiMessage =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setResendVerificationState("error");
      setResendVerificationMessage(apiMessage || fallback);
    } finally {
      setIsResendingVerification(false);
    }
  };

  return (
    <DashboardShell role={role} userName={fullName} onLogout={logout}>
      <OverviewBanner
        message={bannerMessage}
        showResendAction={showResendVerificationAction}
        isResending={isResendingVerification}
        resendMessage={resendVerificationMessage}
        resendState={resendVerificationState}
        onResend={() => void handleResendVerification()}
      />

      <OverviewStatsGrid items={statItems} />

      <section className="mt-4 grid gap-4 lg:grid-cols-3">
        <RecentOrdersCard
          role={role}
          orders={recentOrders}
          isLoading={activeQueries.some((query) => query.isPending)}
        />
        <OverviewSnapshotCard
          role={role}
          usersByRole={usersByRole}
          categoriesCount={categoriesCount}
          sellerStatusBreakdown={sellerStatusBreakdown}
        />
      </section>
    </DashboardShell>
  );
}

export default DashboardPage;
