import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ITEMS_PER_PAGE } from "@/features/admin/products/utils";

interface AdminProductsPaginationProps {
  page: number;
  pages: number;
  total: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

function AdminProductsPagination({
  page,
  pages,
  total,
  hasPrev,
  hasNext,
  onPrevious,
  onNext,
}: AdminProductsPaginationProps) {
  if (pages <= 1) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-4">
      <p className="text-xs text-muted-foreground">
        Page {page} of {pages}
        {total > 0 && (
          <>
            {" "}
            · {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, total)} of {total}
          </>
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onPrevious} disabled={!hasPrev}>
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button variant="outline" size="sm" onClick={onNext} disabled={!hasNext}>
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default AdminProductsPagination;
