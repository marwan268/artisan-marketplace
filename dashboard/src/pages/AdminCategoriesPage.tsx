import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import * as z from "zod";

import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
  type Category,
} from "@/services/api/categories";
import { useAuthStore } from "@/stores/auth.store";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(100, "Category name cannot exceed 100 characters."),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters.")
    .optional()
    .or(z.literal("")),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
};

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
      {feedback && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-rose-300 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <Card className="rounded-2xl border-border/70">
          <CardHeader>
            <CardTitle>Add category</CardTitle>
            <CardDescription>Create a new category for artisans and products.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={createForm.handleSubmit(handleCreateSubmit)}>
              <div className="space-y-2">
                <label htmlFor="category-name" className="text-sm font-medium">
                  Name
                </label>
                <Input
                  id="category-name"
                  placeholder="e.g. Pottery"
                  {...createForm.register("name")}
                />
                {createForm.formState.errors.name && (
                  <p className="text-xs text-destructive">{createForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="category-description" className="text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="category-description"
                  rows={4}
                  className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                  placeholder="Optional short description"
                  {...createForm.register("description")}
                />
                {createForm.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {createForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
                Add category
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Category list</CardTitle>
                <CardDescription>Manage active categories shown in the marketplace.</CardDescription>
              </div>
              <div className="text-sm text-muted-foreground">Total categories: {categories.length}</div>
            </div>
          </CardHeader>

          <CardContent>
            {categoriesQuery.isPending ? (
              <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle className="size-4 animate-spin" />
                  Loading categories...
                </span>
              </div>
            ) : categoriesQuery.isError ? (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                Failed to load categories.
              </div>
            ) : categories.length === 0 ? (
              <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
                No categories found.
              </div>
            ) : (
              <div className="space-y-3">
                {categories.map((category) => {
                  const categoryId = category.id ?? category._id;
                  const isUpdatingCurrent =
                    updateMutation.isPending && updateMutation.variables?.categoryId === categoryId;
                  const isDeletingCurrent =
                    deleteMutation.isPending && deleteModalCategory
                      ? (deleteModalCategory.id ?? deleteModalCategory._id) === categoryId
                      : false;

                  return (
                    <div
                      key={categoryId ?? category.name}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/70 bg-muted/10 p-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-base font-semibold text-foreground">{category.name}</p>
                        <p className="text-xs text-muted-foreground">Slug: {category.slug || "-"}</p>
                        <p className="text-sm text-muted-foreground">
                          {category.description?.trim() || "No description"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Created: {formatDate(category.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(category)}>
                          {isUpdatingCurrent ? <LoaderCircle className="size-4 animate-spin" /> : <Pencil className="size-4" />}
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteModalCategory(category)}
                          disabled={isDeletingCurrent}
                        >
                          {isDeletingCurrent ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {editModalCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-xl border bg-background p-5 shadow-2xl">
            <h3 className="text-lg font-semibold">Edit category</h3>
            <p className="mt-1 text-sm text-muted-foreground">Update details for {editModalCategory.name}.</p>

            <form className="mt-4 space-y-3" onSubmit={editForm.handleSubmit(handleEditSubmit)}>
              <div className="space-y-2">
                <label htmlFor="edit-category-name" className="text-sm font-medium">
                  Name
                </label>
                <Input id="edit-category-name" {...editForm.register("name")} />
                {editForm.formState.errors.name && (
                  <p className="text-xs text-destructive">{editForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-category-description" className="text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="edit-category-description"
                  rows={4}
                  className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                  {...editForm.register("description")}
                />
                {editForm.formState.errors.description && (
                  <p className="text-xs text-destructive">{editForm.formState.errors.description.message}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={closeEditModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
                  Save changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModalCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-2xl">
            <h3 className="text-lg font-semibold">Delete category?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This will remove <span className="font-medium text-foreground">{deleteModalCategory.name}</span>.
              If products are linked to this category, the API will block deletion.
            </p>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteModalCategory(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                onClick={() => void handleDeleteConfirm()}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
                Confirm delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default AdminCategoriesPage;
