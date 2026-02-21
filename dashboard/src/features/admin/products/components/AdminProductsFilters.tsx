import { Search, User } from "lucide-react";

import { Input } from "@/components/ui/input";

interface AdminProductsFiltersProps {
  searchInput: string;
  sellerInput: string;
  sort: string;
  onSearchInputChange: (value: string) => void;
  onSellerInputChange: (value: string) => void;
  onSortChange: (value: string) => void;
}

function AdminProductsFilters({
  searchInput,
  sellerInput,
  sort,
  onSearchInputChange,
  onSellerInputChange,
  onSortChange,
}: AdminProductsFiltersProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="grid w-full gap-3 md:grid-cols-2 lg:max-w-2xl">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by product name"
            className="pl-9"
            value={searchInput}
            onChange={(event) => onSearchInputChange(event.target.value)}
          />
        </div>

        <div className="relative w-full">
          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Filter by seller name/email"
            className="pl-9"
            value={sellerInput}
            onChange={(event) => onSellerInputChange(event.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="admin-products-sort" className="text-sm text-muted-foreground">
          Sort
        </label>
        <select
          id="admin-products-sort"
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
        >
          <option value="-createdAt">Newest</option>
          <option value="createdAt">Oldest</option>
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
          <option value="price">Price low-high</option>
          <option value="-price">Price high-low</option>
          <option value="quantity">Quantity low-high</option>
          <option value="-quantity">Quantity high-low</option>
        </select>
      </div>
    </div>
  );
}

export default AdminProductsFilters;
