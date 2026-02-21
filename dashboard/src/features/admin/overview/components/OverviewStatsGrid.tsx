import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { StatItem } from "@/features/admin/overview/utils";

interface OverviewStatsGridProps {
  items: StatItem[];
}

function OverviewStatsGrid({ items }: OverviewStatsGridProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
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
  );
}

export default OverviewStatsGrid;
