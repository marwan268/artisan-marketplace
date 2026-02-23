import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrdersPaginationProps {
  page: number;
  pages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export function OrdersPagination({
  page,
  pages,
  total,
  limit,
  onPageChange,
}: OrdersPaginationProps) {
  if (pages <= 1) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-4">
      <p className="text-xs text-muted-foreground">
        Page {page} of {pages}
        {total > 0 && (
          <>
            {" "}
            · {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
          </>
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
