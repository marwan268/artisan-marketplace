import { Card, CardContent, CardFooter } from "@/components/ui/card";

function ProductCardSkeleton() {
  return (
    <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border-border/70 bg-card/80 py-0">
      <div className="aspect-square w-full animate-pulse bg-muted/60" />

      <CardContent className="flex-1 space-y-3 p-4">
        <div className="space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-muted/70" />
          <div className="h-3 w-full animate-pulse rounded bg-muted/60" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-muted/60" />
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="space-y-1">
            <div className="h-3 w-12 animate-pulse rounded bg-muted/60" />
            <div className="h-6 w-20 animate-pulse rounded bg-muted/70" />
          </div>
          <div className="h-7 w-20 animate-pulse rounded-full bg-muted/70" />
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 border-t border-border/60 p-4">
        <div className="h-9 flex-1 animate-pulse rounded-md bg-muted/70" />
        <div className="h-9 flex-1 animate-pulse rounded-md bg-muted/70" />
      </CardFooter>
    </Card>
  );
}

export default ProductCardSkeleton;
