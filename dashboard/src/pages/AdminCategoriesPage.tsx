import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";

import DashboardShell from "@/components/layout/DashboardShell";
import CategoriesFeedback from "@/features/admin/categories/components/CategoriesFeedback";
import CategoryCreateFormCard from "@/features/admin/categories/components/CategoryCreateFormCard";
import CategoryListCard from "@/features/admin/categories/components/CategoryListCard";
import DeleteCategoryModal from "@/features/admin/categories/components/DeleteCategoryModal";
import EditCategoryModal from "@/features/admin/categories/components/EditCategoryModal";
import {
  categorySchema,
  type CategoryFormValues,
} from "@/features/admin/categories/constants";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
  type Category,
} from "@/services/api/categories";
import { useAuthStore } from "@/stores/auth.store";

function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [editModalCategory, setEditModalCategory] = useState<Category | null>(null);
  const [deleteModalCategory, setDeleteModalCategory] = useState<Category | null>(null);

  const createForm = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const editForm = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: getCategories,
    enabled: user?.role === "admin",
  });

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      setFeedback({ type: "success", text: "Category created successfully." });
      createForm.reset({ name: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      void queryClient.invalidateQueries({ queryKey: ["overview", "categories"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to create category."
          : "Failed to create category.";
      setFeedback({ type: "error", text: message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ categoryId, values }: { categoryId: string; values: CategoryFormValues }) =>
      updateCategory(categoryId, {
        name: values.name,
        description: values.description || undefined,
      }),
    onSuccess: () => {
      setFeedback({ type: "success", text: "Category updated successfully." });
      setEditModalCategory(null);
      editForm.reset({ name: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      void queryClient.invalidateQueries({ queryKey: ["overview", "categories"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to update category."
          : "Failed to update category.";
      setFeedback({ type: "error", text: message });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => deleteCategory(categoryId),
    onSuccess: (response) => {
      setFeedback({ type: "success", text: response.message || "Category deleted successfully." });
      setDeleteModalCategory(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      void queryClient.invalidateQueries({ queryKey: ["overview", "categories"] });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
            "Failed to delete category."
          : "Failed to delete category.";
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

  const categories = categoriesQuery.data?.data.categories ?? [];

  const openEditModal = (category: Category) => {
    setEditModalCategory(category);
    editForm.reset({
      name: category.name,
      description: category.description || "",
    });
  };

  const closeEditModal = () => {
    if (updateMutation.isPending) return;
    setEditModalCategory(null);
    editForm.reset({ name: "", description: "" });
  };

  const handleCreateSubmit = async (values: CategoryFormValues) => {
    await createMutation.mutateAsync({
      name: values.name,
      description: values.description || undefined,
      isActive: true,
    });
  };

  const handleEditSubmit = async (values: CategoryFormValues) => {
    if (!editModalCategory) return;

    const categoryId = editModalCategory.id ?? editModalCategory._id;
    if (!categoryId) return;

    await updateMutation.mutateAsync({
      categoryId,
      values,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalCategory) return;

    const categoryId = deleteModalCategory.id ?? deleteModalCategory._id;
    if (!categoryId) return;

    await deleteMutation.mutateAsync(categoryId);
  };

  return (
    <DashboardShell
      role="admin"
      userName={`${user.firstName} ${user.lastName}`.trim() || "Admin"}
      onLogout={logout}
      title="Categories"
      subtitle="Create, edit, and remove marketplace categories."
    >
      <CategoriesFeedback feedback={feedback} />

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <CategoryCreateFormCard
          form={createForm}
          isSubmitting={createMutation.isPending}
          onSubmit={handleCreateSubmit}
        />
        <CategoryListCard
          categories={categories}
          isPending={categoriesQuery.isPending}
          isError={categoriesQuery.isError}
          updatingCategoryId={updateMutation.variables?.categoryId}
          deletingCategoryId={deleteModalCategory?.id ?? deleteModalCategory?._id}
          onEdit={openEditModal}
          onDelete={setDeleteModalCategory}
        />
      </div>

      <EditCategoryModal
        category={editModalCategory}
        form={editForm}
        isSubmitting={updateMutation.isPending}
        onCancel={closeEditModal}
        onSubmit={handleEditSubmit}
      />

      <DeleteCategoryModal
        category={deleteModalCategory}
        isSubmitting={deleteMutation.isPending}
        onCancel={() => setDeleteModalCategory(null)}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </DashboardShell>
  );
}

export default AdminCategoriesPage;
