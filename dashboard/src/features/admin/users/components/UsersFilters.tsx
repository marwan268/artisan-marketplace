import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  userRoleFilters,
  userVerificationFilters,
} from "@/features/admin/users/constants";

interface UsersFiltersProps {
  search: string;
  roleFilter: string;
  verificationFilter: string;
  total: number;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
  onVerificationFilterChange: (value: string) => void;
}

function UsersFilters({
  search,
  roleFilter,
  verificationFilter,
  total,
  onSearchChange,
  onRoleFilterChange,
  onVerificationFilterChange,
}: UsersFiltersProps) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid w-full gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by name or email"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
              value={roleFilter}
              onChange={(event) => onRoleFilterChange(event.target.value)}
            >
              {userRoleFilters.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
              value={verificationFilter}
              onChange={(event) => onVerificationFilterChange(event.target.value)}
            >
              {userVerificationFilters.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="shrink-0 text-sm text-muted-foreground">{total} users</p>
      </div>
    </div>
  );
}

export default UsersFilters;
