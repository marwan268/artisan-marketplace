import { LoaderCircle, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/features/admin/categories/utils";
import type { Category } from "@/services/api/categories";

interface CategoryListCardProps {
  categories: Category[];
  isPending: boolean;
  isError: boolean;
  updatingCategoryId?: string;
  deletingCategoryId?: string;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

function CategoryListCard({
  categories,
  isPending,
  isError,
  updatingCategoryId,
  deletingCategoryId,
  onEdit,
  onDelete,
}: CategoryListCardProps) {
  return (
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
        {isPending ? (
          <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-muted/30 p-6 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="size-4 animate-spin" />
              Loading categories...
            </span>
          </div>
        ) : isError ? (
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
              const isUpdatingCurrent = updatingCategoryId === categoryId;
              const isDeletingCurrent = deletingCategoryId === categoryId;

              return (
                <div
                  key={categoryId ?? category.name}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/70 bg-muted/10 p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-base font-semibold text-foreground">{category.name}</p>
                    <p className="text-xs text-muted-foreground">Slug: {category.slug || "-"}</p>
                    <p className="text-sm text-muted-foreground">{category.description?.trim() || "No description"}</p>
                    <p className="text-xs text-muted-foreground">Created: {formatDate(category.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => onEdit(category)}>
                      {isUpdatingCurrent ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Pencil className="size-4" />
                      )}
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onDelete(category)}
                      disabled={isDeletingCurrent}
                    >
                      {isDeletingCurrent ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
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
  );
}

export default CategoryListCard;
