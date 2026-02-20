import { Activity, FolderKanban, LoaderCircle, Package, ShoppingCart, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useOverviewData,
  type OverviewRole,
} from "@/features/overview/api/use-overview-data";
import { getCurrentUser, resendVerificationEmail } from "@/services/api/auth";
import type { OverviewOrder, OverviewUserRef } from "@/services/api/overview";
import { useAuthStore } from "@/stores/auth.store";

type ApiErrorShape = {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

const countFormatter = new Intl.NumberFormat();
const amountFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCount = (value: number | null) => {
  if (value === null) return "--";
  return countFormatter.format(value);
};

const formatAmount = (value: number | null) => {
  if (value === null) return "--";
  return amountFormatter.format(value);
};

const formatDate = (value?: string) => {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
};

const formatUserName = (value?: string | OverviewUserRef) => {
  if (!value || typeof value === "string") return "Unknown";

  const fullName = `${value.firstName ?? ""} ${value.lastName ?? ""}`.trim();
  if (fullName) return fullName;
  if (value.email) return value.email;

  return "Unknown";
};

const formatOrderNumber = (order: OverviewOrder) => {
  if (order.orderNumber) return order.orderNumber;
  const id = order.id ?? order._id;
  if (!id) return "N/A";
  return id.slice(-8).toUpperCase();
};

const formatStatusLabel = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const getStatusBadgeClassName = (status: string) => {
  switch (status) {
    case "delivered":
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    case "shipped":
      return "border-sky-300 bg-sky-50 text-sky-700";
    case "confirmed":
      return "border-violet-300 bg-violet-50 text-violet-700";
    case "cancelled":
      return "border-rose-300 bg-rose-50 text-rose-700";
    default:
      return "border-amber-300 bg-amber-50 text-amber-700";
  }
};

const extractErrorMessage = (error: unknown) => {
  if (!error || typeof error !== "object") {
    return "Failed to load dashboard overview data.";
  }

  const parsed = error as ApiErrorShape;
  if (parsed.response?.data?.message) return parsed.response.data.message;
  if (parsed.message) return parsed.message;

  return "Failed to load dashboard overview data.";
};

const VERIFICATION_REQUIRED_MESSAGE = "Please verify your email address to access this resource.";

function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [resendVerificationMessage, setResendVerificationMessage] = useState<string | null>(
    null,
  );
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

  const statItems =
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
  const bannerMessage = isUnverifiedArtisan
    ? VERIFICATION_REQUIRED_MESSAGE
    : overviewErrorMessage;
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
      {bannerMessage && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p>{bannerMessage}</p>
            {showResendVerificationAction && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleResendVerification}
                disabled={isResendingVerification}
                className="border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
              >
                {isResendingVerification && <LoaderCircle className="size-4 animate-spin" />}
                Resend verify email
              </Button>
            )}
          </div>

          {resendVerificationMessage && (
            <p
              className={`mt-2 text-xs ${
                resendVerificationState === "success" ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              {resendVerificationMessage}
            </p>
          )}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statItems.map((item) => (
          <Card key={item.title} className="rounded-2xl border-border/70 py-5">
            <CardHeader className="gap-1 pb-0">
              <CardDescription>{item.title}</CardDescription>
              <CardTitle className="text-2xl">{item.value}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between pt-2">
              <p className="text-sm text-muted-foreground">{item.description}</p>
              <span className="grid h-9 w-9 place-items-center rounded-full border bg-muted/40">
                <item.icon className="h-4 w-4 text-muted-foreground" />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/70 lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              {role === "admin"
                ? "Latest marketplace orders across all sellers."
                : "Latest orders for your store."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeQueries.some((query) => query.isPending) ? (
              <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                Loading overview data...
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                No orders found yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.slice(0, 6).map((order) => (
                  <div
                    key={order.id ?? order._id}
                    className="rounded-xl border border-border/70 bg-muted/20 px-4 py-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          #{formatOrderNumber(order)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClassName(order.status)}`}
                      >
                        {formatStatusLabel(order.status)}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                      <p>
                        Buyer: <span className="text-foreground">{formatUserName(order.user)}</span>
                      </p>
                      {role === "admin" && (
                        <p>
                          Seller: <span className="text-foreground">{formatUserName(order.seller)}</span>
                        </p>
                      )}
                      <p>
                        Order value: <span className="text-foreground">{formatAmount(order.totalPrice)}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70">
          <CardHeader>
            <CardTitle>{role === "admin" ? "Users Snapshot" : "Order Status"}</CardTitle>
            <CardDescription>
              {role === "admin"
                ? "Current account distribution and category count."
                : "Breakdown of your order pipeline."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {role === "admin" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Admins</span>
                  <span className="font-semibold text-foreground">{formatCount(usersByRole.admin)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Artisans</span>
                  <span className="font-semibold text-foreground">{formatCount(usersByRole.artisan)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Customers</span>
                  <span className="font-semibold text-foreground">{formatCount(usersByRole.user)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Categories</span>
                  <span className="font-semibold text-foreground">{formatCount(categoriesCount)}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {sellerStatusBreakdown.map((entry) => (
                  <div
                    key={entry.status}
                    className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm"
                  >
                    <span className="text-muted-foreground">
                      {formatStatusLabel(entry.status)}
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatCount(entry.count)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

    </DashboardShell>
  );
}

export default DashboardPage;
