import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCreateProduct } from "@/features/products/api/use-create-product";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import type { CreateProductInput } from "@/services/api/products";
import { cn } from "@/lib/utils";

const addProductSchema = z.object({
  name: z
    .string()
    .catch("")
    .refine((s) => s.trim().length > 0, "Product name is required")
    .refine((s) => s.length >= 3, "Product name must be at least 3 characters")
    .refine((s) => s.length <= 200, "Product name cannot exceed 200 characters"),
  description: z
    .string()
    .catch("")
    .refine((s) => s.trim().length > 0, "Description is required")
    .refine((s) => s.length >= 10, "Description must be at least 10 characters")
    .refine((s) => s.length <= 2000, "Description cannot exceed 2000 characters"),
  price: z
    .number()
    .catch(0)
    .refine((n) => !Number.isNaN(n), "Price is required")
    .refine((n) => n >= 0, "Price cannot be negative")
    .refine((n) => n <= 1_000_000, "Price cannot exceed 1,000,000"),
  quantity: z
    .number()
    .catch(0)
    .refine(Number.isInteger, "Quantity must be a whole number")
    .refine((n) => n >= 0, "Quantity cannot be negative"),
  category: z
    .string()
    .catch("")
    .refine((s) => s.trim().length > 0, "Please select a category"),
  weight: z.number().min(0, "Weight cannot be negative").optional().catch(undefined),
  dimensions: z
    .object({
      length: z.number().min(0, "Length cannot be negative"),
      width: z.number().min(0, "Width cannot be negative"),
      height: z.number().min(0, "Height cannot be negative"),
    })
    .optional(),
  tags: z.string().optional(),
  isActive: z.boolean().default(true),
});

type AddProductFormValues = {
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  weight?: number;
  dimensions?: { length: number; width: number; height: number };
  tags?: string;
  isActive: boolean;
};

const fileListSchema = z
  .custom<FileList | null>()
  .refine((val) => val != null && val.length > 0, "At least one image is required")
  .refine((val) => val != null && Array.from(val).every((f) => f instanceof File));

type AddProductFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
};

export function AddProductForm({
  onSuccess,
  onCancel,
  showCancel = true,
}: AddProductFormProps) {
  const [imageError, setImageError] = useState<string | null>(null);
  const [fileList, setFileList] = useState<FileList | null>(null);

  const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesError } = useGetCategories();
  const categories = categoriesData?.data?.categories ?? [];

  const createProduct = useCreateProduct();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    setError,
  } = useForm<AddProductFormValues>({
    resolver: zodResolver(addProductSchema) as Resolver<AddProductFormValues>,
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      quantity: 0,
      category: "",
      weight: undefined,
      dimensions: { length: 0, width: 0, height: 0 },
      tags: "",
      isActive: true,
    },
  });

  const selectedCategory = watch("category");

  const onSubmit = async (values: AddProductFormValues) => {
    setImageError(null);
    const parsed = fileListSchema.safeParse(fileList);
    if (!parsed.success) {
      setImageError("At least one product image is required.");
      return;
    }
    const files = Array.from(parsed.data!);
    // Backend expects category ObjectIds (24-char hex), not names
    const validId = /^[a-fA-F0-9]{24}$/.test(values.category?.trim() ?? "")
      ? values.category!.trim()
      : null;
    if (!validId) {
      setError("category", { type: "server", message: "Please select a valid category." });
      setImageError("Please select a valid category.");
      return;
    }
    const payload: CreateProductInput & { images: File[] } = {
      name: values.name,
      description: values.description,
      price: values.price,
      quantity: values.quantity,
      categories: [validId],
      isActive: values.isActive,
      images: files,
    };
    if (values.weight != null && values.weight > 0) {
      payload.weight = values.weight;
    }
    if (
      values.dimensions &&
      (values.dimensions.length > 0 ||
        values.dimensions.width > 0 ||
        values.dimensions.height > 0)
    ) {
      payload.dimensions = {
        length: values.dimensions.length ?? 0,
        width: values.dimensions.width ?? 0,
        height: values.dimensions.height ?? 0,
      };
    }
    if (values.tags?.trim()) {
      payload.tags = values.tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    }
    try {
      await createProduct.mutateAsync(payload);
      onSuccess?.();
    } catch (err: unknown) {
      const ax = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { message?: string; error?: Record<string, string> }; status?: number } }).response
        : null;
      const data = ax?.data;
      const status = ax?.status;

      // Backend validation returns 400 with { error: { field: message } }
      if (status === 400 && data?.error && typeof data.error === "object") {
        const messages = Object.entries(data.error as Record<string, string>);
        const firstMessage = messages.map(([, msg]) => msg).join(" ");
        setImageError(firstMessage || "Validation failed.");
        messages.forEach(([field, msg]) => {
          const formField = field === "categories" ? "category" : field;
          setError(formField as keyof AddProductFormValues, { type: "server", message: msg });
        });
        return;
      }

      const message = data?.message
        ?? (err && typeof err === "object" && "message" in err ? String((err as { message: string }).message) : null)
        ?? "Failed to create product.";
      setImageError(message);
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setValue("category", e.target.value);
  };

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>Add product</CardTitle>
        <CardDescription>
          Fill in the details below. At least one image and one category are required.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <label htmlFor="name" className="text-sm font-medium text-foreground">
              Name
            </label>
            <Input
              id="name"
              {...register("name", { setValueAs: (v) => (v === "" ? undefined : v) })}
              placeholder="Product name"
              className={cn(errors.name && "border-destructive")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <label htmlFor="description" className="text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              id="description"
              {...register("description", { setValueAs: (v) => (v === "" ? undefined : v) })}
              placeholder="Product description"
              rows={4}
              className={cn(
                "border-input rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                errors.description && "border-destructive",
              )}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor="price" className="text-sm font-medium text-foreground">
                Price
              </label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min={0}
                {...register("price", {
                  setValueAs: (v) => (v === "" || v === undefined ? 0 : Number(v)),
                })}
                className={cn(errors.price && "border-destructive")}
              />
              {errors.price && (
                <p className="text-xs text-destructive">{errors.price.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <label htmlFor="quantity" className="text-sm font-medium text-foreground">
                Quantity
              </label>
              <Input
                id="quantity"
                type="number"
                min={0}
                step={1}
                {...register("quantity", {
                  setValueAs: (v) => (v === "" || v === undefined ? 0 : Number(v)),
                })}
                className={cn(errors.quantity && "border-destructive")}
              />
              {errors.quantity && (
                <p className="text-xs text-destructive">{errors.quantity.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-sm font-medium text-foreground">Images</span>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                setFileList(e.target.files);
                setImageError(null);
              }}
              className="cursor-pointer"
            />
            {imageError && <p className="text-xs text-destructive">{imageError}</p>}
          </div>

          <div className="grid gap-2">
            <label htmlFor="category" className="text-sm font-medium text-foreground">
              Category
            </label>
            {categoriesLoading ? (
              <p className="text-sm text-muted-foreground">Loading categories…</p>
            ) : categoriesError ? (
              <p className="text-sm text-amber-600">
                Could not load categories. Ensure the backend exposes GET /api/categories.
              </p>
            ) : categories.length === 0 ? (
              <p className="text-sm text-amber-600">
                No categories available. Add categories in the backend to use this form.
              </p>
            ) : (
              <select
                id="category"
                value={selectedCategory}
                onChange={handleCategoryChange}
                className={cn(
                  "border-input h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                  errors.category && "border-destructive",
                )}
              >
                <option value="">Select a category…</option>
                {categories.map((cat) => {
                  const categoryId = cat.id ?? cat._id ?? "";
                  return (
                    <option key={categoryId} value={categoryId}>
                      {cat.name}
                    </option>
                  );
                })}
              </select>
            )}
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <label htmlFor="weight" className="text-sm font-medium text-foreground">
              Weight (kg, optional)
            </label>
            <Input
              id="weight"
              type="number"
              step="0.01"
              min={0}
              placeholder="0"
              {...register("weight", {
                setValueAs: (v) =>
                  v === "" || v === undefined ? undefined : Number(v),
              })}
              className={cn(errors.weight && "border-destructive")}
            />
            {errors.weight && (
              <p className="text-xs text-destructive">{errors.weight.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <span className="text-sm font-medium text-foreground">
              Dimensions (cm, optional)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <div className="grid gap-1">
                <label htmlFor="dimensions.length" className="text-xs text-muted-foreground">
                  Length (cm)
                </label>
                <Input
                  id="dimensions.length"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0"
                  {...register("dimensions.length", {
                    setValueAs: (v) => (v === "" || v === undefined ? 0 : Number(v)),
                  })}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="dimensions.width" className="text-xs text-muted-foreground">
                  Width (cm)
                </label>
                <Input
                  id="dimensions.width"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0"
                  {...register("dimensions.width", {
                    setValueAs: (v) => (v === "" || v === undefined ? 0 : Number(v)),
                  })}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="dimensions.height" className="text-xs text-muted-foreground">
                  Height (cm)
                </label>
                <Input
                  id="dimensions.height"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0"
                  {...register("dimensions.height", {
                    setValueAs: (v) => (v === "" || v === undefined ? 0 : Number(v)),
                  })}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="tags" className="text-sm font-medium text-foreground">
              Tags (optional, comma-separated)
            </label>
            <Input
              id="tags"
              {...register("tags")}
              placeholder="e.g. handmade, wooden, gift"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              {...register("isActive")}
              className="h-4 w-4 rounded border-input"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-foreground">
              List as active (visible in store)
            </label>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border/70 pt-4">
            <Button type="submit" disabled={createProduct.isPending} className="gap-2">
              {createProduct.isPending && (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              )}
              Create product
            </Button>
            {showCancel && onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
