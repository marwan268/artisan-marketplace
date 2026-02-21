import { LoaderCircle } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CategoryFormValues } from "@/features/admin/categories/constants";

interface CategoryCreateFormCardProps {
  form: UseFormReturn<CategoryFormValues>;
  isSubmitting: boolean;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
}

function CategoryCreateFormCard({ form, isSubmitting, onSubmit }: CategoryCreateFormCardProps) {
  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>Add category</CardTitle>
        <CardDescription>Create a new category for artisans and products.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <label htmlFor="category-name" className="text-sm font-medium">
              Name
            </label>
            <Input id="category-name" placeholder="e.g. Pottery" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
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
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
            Add category
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default CategoryCreateFormCard;
