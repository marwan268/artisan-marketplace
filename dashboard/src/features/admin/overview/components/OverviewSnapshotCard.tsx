import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatCount,
  formatStatusLabel,
} from "@/features/admin/overview/utils";
import type { OverviewRole } from "@/features/overview/api/use-overview-data";
import type { OverviewOrder } from "@/services/api/overview";

interface OverviewSnapshotCardProps {
  role: OverviewRole;
  usersByRole: {
    admin: number;
    artisan: number;
    user: number;
  };
  categoriesCount: number | null;
  sellerStatusBreakdown: Array<{
    status: OverviewOrder["status"];
    count: number;
  }>;
}

function OverviewSnapshotCard({
  role,
  usersByRole,
  categoriesCount,
  sellerStatusBreakdown,
}: OverviewSnapshotCardProps) {
  return (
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
                <span className="text-muted-foreground">{formatStatusLabel(entry.status)}</span>
                <span className="font-semibold text-foreground">{formatCount(entry.count)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default OverviewSnapshotCard;
