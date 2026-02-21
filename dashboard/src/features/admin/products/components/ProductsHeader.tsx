import { Input } from "@/components/ui/input";

interface ProductsHeaderProps {
  total: number;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onApplySearch: () => void;
}

function ProductsHeader({
  total,
  searchInput,
  onSearchInputChange,
  onApplySearch,
}: ProductsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-base font-semibold">Your products</h3>
        <p className="text-sm text-muted-foreground">
          {total > 0
            ? `${total} product${total === 1 ? "" : "s"} in your catalog`
            : "No products yet. Add your first listing as an artisan to get started."}
        </p>
      </div>
      <Input
        placeholder="Search your products..."
        className="max-w-xs"
        value={searchInput}
        onChange={(e) => onSearchInputChange(e.target.value)}
        onBlur={onApplySearch}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            (e.target as HTMLInputElement).blur();
          }
        }}
      />
    </div>
  );
}

export default ProductsHeader;
