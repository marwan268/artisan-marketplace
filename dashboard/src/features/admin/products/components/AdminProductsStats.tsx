import { AlertTriangle, Boxes, PackageX, Store } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminProductsStatsProps {
  total: number;
  lowStockCount: number;
  outOfStockCount: number;
  sellerCount: number;
}

function AdminProductsStats({
  total,
  lowStockCount,
  outOfStockCount,
  sellerCount,
}: AdminProductsStatsProps) {
  const statItems = [
    {
      label: "Total products",
      value: total,
      icon: Boxes,
    },
    {
      label: "Low stock",
      value: lowStockCount,
      icon: AlertTriangle,
    },
    {
      label: "Out of stock",
      value: outOfStockCount,
      icon: PackageX,
    },
    {
      label: "Sellers on page",
      value: sellerCount,
      icon: Store,
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statItems.map((item) => (
        <Card key={item.label} className="rounded-2xl border-border/70 py-5">
          <CardHeader className="gap-1 pb-0">
            <CardDescription>{item.label}</CardDescription>
            <CardTitle className="text-2xl">{item.value}</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-end pt-2">
            <span className="grid h-9 w-9 place-items-center rounded-full border bg-muted/40">
              <item.icon className="h-4 w-4 text-muted-foreground" />
            </span>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

export default AdminProductsStats;
