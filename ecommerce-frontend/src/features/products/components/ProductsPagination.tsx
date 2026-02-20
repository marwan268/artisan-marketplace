import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductsPaginationProps {
  currentPage: number;
  visiblePages: number[];
  totalPages: number;
  onPageChange: (page: number) => void;
}

function ProductsPagination({
  currentPage,
  visiblePages,
  totalPages,
  onPageChange,
}: ProductsPaginationProps) {
  const { t } = useTranslation();

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        {t("productsPage.prev")}
      </Button>

      {visiblePages.map((page, index) => {
        const previous = visiblePages[index - 1];
        const needsGap = previous && page - previous > 1;
        return (
          <div key={`${page}-${index}`} className="flex items-center gap-2">
            {needsGap && <span className="px-1 text-sm text-muted-foreground">...</span>}
            <Button
              type="button"
              size="sm"
              variant={page === currentPage ? "default" : "outline"}
              onClick={() => onPageChange(page)}
              className={cn("min-w-9")}
            >
              {page}
            </Button>
          </div>
        );
      })}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        {t("productsPage.next")}
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default ProductsPagination;
