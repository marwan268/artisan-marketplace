import { LoaderCircle } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CategoryFormValues } from "@/features/admin/categories/constants";
import type { Category } from "@/services/api/categories";

interface EditCategoryModalProps {
  category: Category | null;
  form: UseFormReturn<CategoryFormValues>;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
}

function EditCategoryModal({
  category,
  form,
  isSubmitting,
  onCancel,
  onSubmit,
}: EditCategoryModalProps) {
  if (!category) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-lg rounded-xl border bg-background p-5 shadow-2xl">
        <h3 className="text-lg font-semibold">Edit category</h3>
        <p className="mt-1 text-sm text-muted-foreground">Update details for {category.name}.</p>

        <form className="mt-4 space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <label htmlFor="edit-category-name" className="text-sm font-medium">
              Name
            </label>
            <Input id="edit-category-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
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
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditCategoryModal;
