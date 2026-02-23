import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminOrdersFilters from "@/features/admin/orders/components/AdminOrdersFilters";
import AdminOrdersTable from "@/features/admin/orders/components/AdminOrdersTable";
import { useAdminDeleteOrder } from "@/features/orders/api/use-admin-delete-order";
import { useAdminMarkOrderPaid } from "@/features/orders/api/use-admin-mark-order-paid";
import { useAdminUpdateOrderStatus } from "@/features/orders/api/use-admin-update-order-status";
import { useGetAdminOrders } from "@/features/orders/api/use-get-admin-orders";
import { OrdersPagination } from "@/features/orders/components/OrdersPagination";
import { STATUS_LABELS } from "@/features/orders/utils";
import type { Order, OrderStatus } from "@/services/api/orders";
import { useAuthStore } from "@/stores/auth.store";

const ITEMS_PER_PAGE = 20;

type ConfirmState =
  | { type: "advance"; order: Order; nextStatus: OrderStatus }
  | { type: "paid"; order: Order }
  | { type: "delete"; order: Order }
  | null;

const getOrderId = (order: Order) => order._id ?? order.id ?? "";

function AdminOrdersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const paid = (searchParams.get("paid") as "all" | "paid" | "unpaid") ?? "all";
  const delivered =
    (searchParams.get("delivered") as "all" | "delivered" | "undelivered") ?? "all";

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    setSearchParams(next);
  };

  const ordersQuery = useGetAdminOrders({
    page,
    limit: ITEMS_PER_PAGE,
    sort: "-createdAt",
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
    ...(paid === "all" ? {} : { isPaid: paid === "paid" ? "true" : "false" }),
    ...(delivered === "all"
      ? {}
      : { isDelivered: delivered === "delivered" ? "true" : "false" }),
  });

  const updateStatusMutation = useAdminUpdateOrderStatus();
  const markPaidMutation = useAdminMarkOrderPaid();
  const deleteMutation = useAdminDeleteOrder();

  const loadingAction = useMemo(() => {
    if (updateStatusMutation.isPending && updateStatusMutation.variables?.id) {
      return {
        type: "advance" as const,
        orderId: updateStatusMutation.variables.id,
      };
    }

    if (markPaidMutation.isPending && typeof markPaidMutation.variables === "string") {
      return {
        type: "paid" as const,
        orderId: markPaidMutation.variables,
      };
    }

    if (deleteMutation.isPending && typeof deleteMutation.variables === "string") {
      return {
        type: "delete" as const,
        orderId: deleteMutation.variables,
      };
    }

    return null;
  }, [deleteMutation.isPending, deleteMutation.variables, markPaidMutation.isPending, markPaidMutation.variables, updateStatusMutation.isPending, updateStatusMutation.variables]);

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  const handleConfirm = async () => {
    if (!confirmState) return;

    const orderId = getOrderId(confirmState.order);
    if (!orderId) {
      setFeedback({ type: "error", text: "Order id is missing." });
      setConfirmState(null);
      return;
    }

    try {
      if (confirmState.type === "advance") {
        await updateStatusMutation.mutateAsync({ id: orderId, status: confirmState.nextStatus });
        setFeedback({
          type: "success",
          text: `Order updated to ${STATUS_LABELS[confirmState.nextStatus]}.`,
        });
      } else if (confirmState.type === "paid") {
        await markPaidMutation.mutateAsync(orderId);
        setFeedback({ type: "success", text: "Order marked as paid." });
      } else {
        const response = await deleteMutation.mutateAsync(orderId);
        setFeedback({ type: "success", text: response.message || "Order deleted successfully." });
      }

      setConfirmState(null);
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Operation failed."
          : "Operation failed.";
      setFeedback({ type: "error", text: message });
    }
  };

  const orders = ordersQuery.data?.data.orders ?? [];
  const total = ordersQuery.data?.total ?? orders.length;
  const pages = ordersQuery.data?.pages ?? 1;

  const errorMessage =
    ordersQuery.error && typeof ordersQuery.error === "object" && "message" in ordersQuery.error
      ? String((ordersQuery.error as { message: string }).message)
      : "Failed to load orders.";

  return (
    <DashboardShell
      role="admin"
      userName={`${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || "Admin"}
      onLogout={logout}
      title="Orders"
      subtitle="Monitor and moderate marketplace orders."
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
        <CardHeader>
          <CardTitle>Marketplace orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AdminOrdersFilters
            search={search}
            status={status}
            paid={paid}
            delivered={delivered}
            total={total}
            onSearchChange={(value) => updateParams({ search: value, page: "1" })}
            onStatusChange={(value) => updateParams({ status: value, page: "1" })}
            onPaidChange={(value) =>
              updateParams({ paid: value === "all" ? "" : value, page: "1" })
            }
            onDeliveredChange={(value) =>
              updateParams({ delivered: value === "all" ? "" : value, page: "1" })
            }
          />

          <AdminOrdersTable
            orders={orders}
            isLoading={ordersQuery.isPending}
            isError={ordersQuery.isError}
            errorMessage={errorMessage}
            loadingAction={loadingAction}
            onView={(order) => {
              const orderId = getOrderId(order);
              if (!orderId) return;
              navigate(`/dashboard/orders/${orderId}`);
            }}
            onAdvance={(order, nextStatus) =>
              setConfirmState({
                type: "advance",
                order,
                nextStatus,
              })
            }
            onMarkPaid={(order) => setConfirmState({ type: "paid", order })}
            onDelete={(order) => setConfirmState({ type: "delete", order })}
          />

          <OrdersPagination
            page={page}
            pages={pages}
            total={total}
            limit={ITEMS_PER_PAGE}
            onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => {
          if (!open) setConfirmState(null);
        }}
        title={
          confirmState?.type === "advance"
            ? `Update to ${STATUS_LABELS[confirmState.nextStatus]}`
            : confirmState?.type === "paid"
              ? "Mark order as paid"
              : "Delete order"
        }
        description={
          confirmState?.type === "advance"
            ? "This will update order status and notify the customer."
            : confirmState?.type === "paid"
              ? "Confirm that payment has been received for this order."
              : "This will permanently remove the order."
        }
        confirmLabel={
          confirmState?.type === "advance"
            ? "Update status"
            : confirmState?.type === "paid"
              ? "Mark paid"
              : "Delete"
        }
        variant={confirmState?.type === "delete" ? "danger" : "default"}
        loading={Boolean(loadingAction)}
        onConfirm={() => void handleConfirm()}
      />
    </DashboardShell>
  );
}

export default AdminOrdersPage;
