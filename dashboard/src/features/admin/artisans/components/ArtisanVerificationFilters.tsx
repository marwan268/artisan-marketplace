import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { STATUS_FILTERS } from "@/features/admin/artisans/constants";
import type { ArtisanVerificationStatus } from "@/services/api/artisans";

interface ArtisanVerificationFiltersProps {
  statusFilter: ArtisanVerificationStatus;
  onStatusChange: (status: ArtisanVerificationStatus) => void;
  search: string;
  onSearchChange: (search: string) => void;
  total: number;
  statusCountsPending: boolean;
  statusCounts?: Record<ArtisanVerificationStatus, number>;
}

function ArtisanVerificationFilters({
  statusFilter,
  onStatusChange,
  search,
  onSearchChange,
  total,
  statusCountsPending,
  statusCounts,
}: ArtisanVerificationFiltersProps) {
  return (
    <CardHeader className="gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Artisan Verification Queue</CardTitle>
          <CardDescription>
            Focus on pending requests first, then audit approved or rejected profiles.
          </CardDescription>
        </div>
        <div className="text-sm text-muted-foreground">Total matching artisans: {total}</div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value}
            type="button"
            variant={statusFilter === filter.value ? "default" : "outline"}
            size="sm"
            onClick={() => onStatusChange(filter.value)}
          >
            {filter.label} ({statusCountsPending ? "..." : (statusCounts?.[filter.value] ?? 0)})
          </Button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name, email, specialty, or location"
          className="pl-9"
        />
      </div>
    </CardHeader>
  );
}

export default ArtisanVerificationFilters;
