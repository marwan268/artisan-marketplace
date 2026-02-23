import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

interface ReviewsFiltersProps {
  search: string;
  artisanSearch: string;
  rating: string;
  sort: string;
  total: number;
  onSearchChange: (value: string) => void;
  onArtisanSearchChange: (value: string) => void;
  onRatingChange: (value: string) => void;
  onSortChange: (value: string) => void;
}

function ReviewsFilters({
  search,
  artisanSearch,
  rating,
  sort,
  total,
  onSearchChange,
  onArtisanSearchChange,
  onRatingChange,
  onSortChange,
}: ReviewsFiltersProps) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid w-full gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by review, product, or user"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <Input
            placeholder="Filter by artisan name"
            value={artisanSearch}
            onChange={(event) => onArtisanSearchChange(event.target.value)}
          />

          <select
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
            value={rating}
            onChange={(event) => onRatingChange(event.target.value)}
          >
            <option value="all">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>

        </div>

        <div className="flex items-center gap-3">
          <select
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="rating_high">Rating high-low</option>
            <option value="rating_low">Rating low-high</option>
          </select>

          <p className="shrink-0 text-sm text-muted-foreground">{total} reviews</p>
        </div>
      </div>
    </div>
  );
}

export default ReviewsFilters;
