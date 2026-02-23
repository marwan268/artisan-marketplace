import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { ORDER_STATUSES, STATUS_LABELS } from "@/features/orders/utils";

interface AdminOrdersFiltersProps {
  search: string;
  status: string;
  paid: "all" | "paid" | "unpaid";
  delivered: "all" | "delivered" | "undelivered";
  total: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPaidChange: (value: "all" | "paid" | "unpaid") => void;
  onDeliveredChange: (value: "all" | "delivered" | "undelivered") => void;
}

function AdminOrdersFilters({
  search,
  status,
  paid,
  delivered,
  total,
  onSearchChange,
  onStatusChange,
  onPaidChange,
  onDeliveredChange,
}: AdminOrdersFiltersProps) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid w-full gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by customer, email, or product"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <select
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((entry) => (
              <option key={entry} value={entry}>
                {STATUS_LABELS[entry]}
              </option>
            ))}
          </select>

          <select
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
            value={paid}
            onChange={(event) => onPaidChange(event.target.value as "all" | "paid" | "unpaid")}
          >
            <option value="all">All payments</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <select
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
            value={delivered}
            onChange={(event) =>
              onDeliveredChange(event.target.value as "all" | "delivered" | "undelivered")
            }
          >
            <option value="all">All delivery</option>
            <option value="delivered">Delivered</option>
            <option value="undelivered">Not delivered</option>
          </select>

          <p className="shrink-0 text-sm text-muted-foreground">{total} orders</p>
        </div>
      </div>
    </div>
  );
}

export default AdminOrdersFilters;
