import { LoaderCircle, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/services/api/users";

interface UsersTableProps {
  users: AdminUser[];
  isPending: boolean;
  isError: boolean;
  editingUserId?: string;
  deletingUserId?: string;
  currentUserId?: string;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "short" }).format(date);
};

const getUserId = (user: AdminUser) => user.id ?? user._id ?? "";

function UsersTable({
  users,
  isPending,
  isError,
  editingUserId,
  deletingUserId,
  currentUserId,
  onEdit,
  onDelete,
}: UsersTableProps) {
  if (isPending) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <LoaderCircle className="size-4 animate-spin" />
          Loading users...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        Failed to load users.
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
        No users found for this filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/70">
      <table className="w-full min-w-[880px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">User</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Role</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Email verified</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Artisan status</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Joined</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const userId = getUserId(user);
            const isEditing = editingUserId === userId;
            const isDeleting = deletingUserId === userId;
            const isCurrentUser = currentUserId === userId;

            return (
              <tr key={userId || user.email} className="border-b border-border/50 hover:bg-muted/20">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {user.profileImage ? (
                      <img src={user.profileImage} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <UserRound className="size-5" />
                      </span>
                    )}
                    <div>
                      <p className="font-medium text-foreground">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3">
                  <span className="inline-flex rounded-full border px-2 py-0.5 text-xs capitalize">
                    {user.role}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2 py-0.5 text-xs",
                      user.isVerified
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-amber-300 bg-amber-50 text-amber-700",
                    )}
                  >
                    {user.isVerified ? "Verified" : "Unverified"}
                  </span>
                </td>

                <td className="px-4 py-3 text-muted-foreground capitalize">
                  {user.role === "artisan" ? user.artisanVerificationStatus ?? "pending" : "-"}
                </td>

                <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => onEdit(user)} disabled={isEditing}>
                      {isEditing && <LoaderCircle className="size-4 animate-spin" />}
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      onClick={() => onDelete(user)}
                      disabled={isDeleting || isCurrentUser}
                    >
                      {isDeleting && <LoaderCircle className="size-4 animate-spin" />}
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UsersTable;
