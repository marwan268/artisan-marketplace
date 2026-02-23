import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  USER_PAGE_SIZE,
  userEditSchema,
  type UserEditFormValues,
} from "@/features/admin/users/constants";
import DeleteUserModal from "@/features/admin/users/components/DeleteUserModal";
import EditUserModal from "@/features/admin/users/components/EditUserModal";
import UsersFeedback from "@/features/admin/users/components/UsersFeedback";
import UsersFilters from "@/features/admin/users/components/UsersFilters";
import UsersTable from "@/features/admin/users/components/UsersTable";
import {
  deleteUser,
  getUsers,
  updateUser,
  type AdminUser,
} from "@/services/api/users";
import { useAuthStore } from "@/stores/auth.store";

function AdminUsersPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editModalUser, setEditModalUser] = useState<AdminUser | null>(null);
  const [deleteModalUser, setDeleteModalUser] = useState<AdminUser | null>(null);

  const editForm = useForm<UserEditFormValues>({
    resolver: zodResolver(userEditSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "user",
      isVerified: true,
    },
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: getUsers,
    enabled: user?.role === "admin",
  });

  const updateMutation = useMutation({
    mutationFn: ({
      userId,
      values,
    }: {
      userId: string;
      values: UserEditFormValues;
    }) =>
      updateUser(userId, {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        role: values.role,
        isVerified: values.isVerified,
      }),
    onSuccess: () => {
      setFeedback({ type: "success", text: "User updated successfully." });
      setEditModalUser(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update user."
          : "Failed to update user.";
      setFeedback({ type: "error", text: message });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: (response) => {
      setFeedback({ type: "success", text: response.message || "User deleted successfully." });
      setDeleteModalUser(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to delete user."
          : "Failed to delete user.";
      setFeedback({ type: "error", text: message });
    },
  });

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  if (!user) {
    return <Navigate to="/?auth=login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const users = usersQuery.data?.data.users ?? [];
  const normalizedSearch = search.trim().toLowerCase();

  const filteredUsers = useMemo(
    () =>
      users.filter((candidate) => {
        if (
          normalizedSearch &&
          !`${candidate.firstName} ${candidate.lastName} ${candidate.email}`
            .toLowerCase()
            .includes(normalizedSearch)
        ) {
          return false;
        }

        if (roleFilter !== "all" && candidate.role !== roleFilter) {
          return false;
        }

        if (verificationFilter === "verified" && !candidate.isVerified) {
          return false;
        }

        if (verificationFilter === "unverified" && candidate.isVerified) {
          return false;
        }

        return true;
      }),
    [users, normalizedSearch, roleFilter, verificationFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / USER_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * USER_PAGE_SIZE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + USER_PAGE_SIZE);

  const openEditModal = (selectedUser: AdminUser) => {
    setEditModalUser(selectedUser);
    editForm.reset({
      firstName: selectedUser.firstName,
      lastName: selectedUser.lastName,
      email: selectedUser.email,
      role: selectedUser.role,
      isVerified: Boolean(selectedUser.isVerified),
    });
  };

  const closeEditModal = () => {
    if (updateMutation.isPending) return;
    setEditModalUser(null);
    editForm.reset({
      firstName: "",
      lastName: "",
      email: "",
      role: "user",
      isVerified: true,
    });
  };

  const handleEditSubmit = async (values: UserEditFormValues) => {
    if (!editModalUser) return;
    const userId = editModalUser.id ?? editModalUser._id;
    if (!userId) return;
    await updateMutation.mutateAsync({ userId, values });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalUser) return;
    const userId = deleteModalUser.id ?? deleteModalUser._id;
    if (!userId) return;
    await deleteMutation.mutateAsync(userId);
  };

  const currentUserId = user.id ?? user._id;

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Users"
      subtitle="Manage user access, roles, and account verification status."
    >
      <UsersFeedback feedback={feedback} />

      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <UsersFilters
            search={search}
            roleFilter={roleFilter}
            verificationFilter={verificationFilter}
            total={filteredUsers.length}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            onRoleFilterChange={(value) => {
              setRoleFilter(value);
              setPage(1);
            }}
            onVerificationFilterChange={(value) => {
              setVerificationFilter(value);
              setPage(1);
            }}
          />

          <UsersTable
            users={paginatedUsers}
            isPending={usersQuery.isPending}
            isError={usersQuery.isError}
            editingUserId={editModalUser?.id ?? editModalUser?._id}
            deletingUserId={deleteModalUser?.id ?? deleteModalUser?._id}
            currentUserId={currentUserId}
            onEdit={openEditModal}
            onDelete={setDeleteModalUser}
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage <= 1}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <EditUserModal
        user={editModalUser}
        form={editForm}
        isSubmitting={updateMutation.isPending}
        onCancel={closeEditModal}
        onSubmit={handleEditSubmit}
      />

      <DeleteUserModal
        user={deleteModalUser}
        isSubmitting={deleteMutation.isPending}
        onCancel={() => setDeleteModalUser(null)}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </DashboardShell>
  );
}

export default AdminUsersPage;
