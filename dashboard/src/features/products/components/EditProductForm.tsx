import { useState, useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUpdateProduct } from "@/features/products/api/use-update-product";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import type { Product, UpdateProductInput } from "@/services/api/products";
import { cn } from "@/lib/utils";

const editProductSchema = z.object({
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

type EditProductFormValues = {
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

type EditProductFormProps = {
  product: Product;
  onSuccess?: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
};

export function EditProductForm({
  product,
  onSuccess,
  onCancel,
  showCancel = true,
}: EditProductFormProps) {
  const productId = product._id ?? product.id ?? "";
  const [imageError, setImageError] = useState<string | null>(null);
  const [keptExistingUrls, setKeptExistingUrls] = useState<string[]>(() => [...(product.images ?? [])]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesError } = useGetCategories();
  const categories = categoriesData?.data?.categories ?? [];
  const updateProduct = useUpdateProduct();

  const firstCategoryId =
    product.categories?.[0] && "id" in product.categories[0]
      ? (product.categories[0] as { id?: string }).id
      : (product.categories?.[0] as { _id?: string })?._id ?? "";

  const initialDimensions = {
    length: Number(product.dimensions?.length) || 0,
    width: Number(product.dimensions?.width) || 0,
    height: Number(product.dimensions?.height) || 0,
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    setError,
    reset,
  } = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema) as Resolver<EditProductFormValues>,
    defaultValues: {
      name: product.name ?? "",
      description: product.description ?? "",
      price: product.price ?? 0,
      quantity: product.quantity ?? 0,
      category: firstCategoryId,
      weight: product.weight,
      dimensions: initialDimensions,
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
      isActive: product.isActive ?? true,
    },
  });

  useEffect(() => {
    const dims = {
      length: Number(product.dimensions?.length) || 0,
      width: Number(product.dimensions?.width) || 0,
      height: Number(product.dimensions?.height) || 0,
    };
    reset({
      name: product.name ?? "",
      description: product.description ?? "",
      price: product.price ?? 0,
      quantity: product.quantity ?? 0,
      category: firstCategoryId,
      weight: product.weight,
      dimensions: dims,
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
      isActive: product.isActive ?? true,
    });
    setKeptExistingUrls([...(product.images ?? [])]);
    setNewFiles([]);
  }, [product, firstCategoryId, reset]);

  const selectedCategory = watch("category");

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setValue("category", e.target.value);
  };

  const removeExistingImage = (url: string) => {
    setKeptExistingUrls((prev) => prev.filter((u) => u !== url));
    setImageError(null);
  };

  const restoreExistingImage = (url: string) => {
    if (!keptExistingUrls.includes(url)) {
      setKeptExistingUrls((prev) => [...prev, url]);
    }
    setImageError(null);
  };

  const onSubmit = async (values: EditProductFormValues) => {
    setImageError(null);
    const totalImages = keptExistingUrls.length + newFiles.length;
    if (totalImages < 1) {
      setImageError("At least one product image is required (keep existing or add new).");
      return;
    }
    const validId = /^[a-fA-F0-9]{24}$/.test(values.category?.trim() ?? "")
      ? values.category!.trim()
      : null;
    if (!validId) {
      setError("category", { type: "server", message: "Please select a valid category." });
      setImageError("Please select a valid category.");
      return;
    }

    const payload: UpdateProductInput & { newImages?: File[] } = {
      name: values.name,
      description: values.description,
      price: values.price,
      quantity: values.quantity,
      categories: [validId],
      isActive: values.isActive,
      existingImages: keptExistingUrls.length > 0 ? keptExistingUrls : undefined,
      newImages: newFiles.length > 0 ? newFiles : undefined,
    };
    if (values.weight != null && values.weight > 0) {
      payload.weight = values.weight;
    }
    payload.dimensions = {
      length: Number(values.dimensions?.length) || 0,
      width: Number(values.dimensions?.width) || 0,
      height: Number(values.dimensions?.height) || 0,
    };
    if (values.tags?.trim()) {
      payload.tags = values.tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    }

    try {
      await updateProduct.mutateAsync({ id: productId, ...payload });
      onSuccess?.();
    } catch (err: unknown) {
      const ax =
        err && typeof err === "object" && "response" in err
          ? (err as {
              response?: { data?: { message?: string; error?: Record<string, string> }; status?: number };
            }).response
          : null;
      const data = ax?.data;
      const status = ax?.status;

      if (status === 400 && data?.error && typeof data.error === "object") {
        const messages = Object.entries(data.error as Record<string, string>);
        const firstMessage = messages.map(([, msg]) => msg).join(" ");
        setImageError(firstMessage || "Validation failed.");
        messages.forEach(([field, msg]) => {
          const formField = field === "categories" ? "category" : field;
          setError(formField as keyof EditProductFormValues, { type: "server", message: msg });
        });
        return;
      }

      const message =
        data?.message ??
        (err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : null) ??
        "Failed to update product.";
      setImageError(message);
    }
  };

  const existingImages = product.images ?? [];

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>Edit product</CardTitle>
        <CardDescription>
          Update the details below. Keep at least one image or add new ones.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <label htmlFor="edit-name" className="text-sm font-medium text-foreground">
              Name
            </label>
            <Input
              id="edit-name"
              {...register("name", { setValueAs: (v) => (v === "" ? undefined : v) })}
              placeholder="Product name"
              className={cn(errors.name && "border-destructive")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <label htmlFor="edit-description" className="text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              id="edit-description"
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
              <label htmlFor="edit-price" className="text-sm font-medium text-foreground">
                Price
              </label>
              <Input
                id="edit-price"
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
              <label htmlFor="edit-quantity" className="text-sm font-medium text-foreground">
                Quantity
              </label>
              <Input
                id="edit-quantity"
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
            {existingImages.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {existingImages.map((url) => {
                  const kept = keptExistingUrls.includes(url);
                  return (
                    <div key={url} className="relative">
                      <img
                        src={url}
                        alt=""
                        className={cn(
                          "h-20 w-20 rounded object-cover border-2",
                          kept ? "border-border" : "border-muted-foreground/30 opacity-50",
                        )}
                      />
                      {kept ? (
                        <button
                          type="button"
                          onClick={() => removeExistingImage(url)}
                          className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                          title="Remove this image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => restoreExistingImage(url)}
                          className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground"
                          title="Restore this image"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                      {!kept && (
                        <p className="mt-0.5 text-xs text-muted-foreground">Removed</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Click the X on an image to remove it from the product. Add new images below.
            </p>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = e.target.files;
                if (files?.length) setNewFiles((prev) => [...prev, ...Array.from(files)]);
                setImageError(null);
              }}
              className="cursor-pointer"
            />
            {newFiles.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {newFiles.length} new file(s) will be uploaded.
              </p>
            )}
            {imageError && <p className="text-xs text-destructive">{imageError}</p>}
          </div>

          <div className="grid gap-2">
            <label htmlFor="edit-category" className="text-sm font-medium text-foreground">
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
                id="edit-category"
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
            <label htmlFor="edit-weight" className="text-sm font-medium text-foreground">
              Weight (kg, optional)
            </label>
            <Input
              id="edit-weight"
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
                <label
                  htmlFor="edit-dimensions.length"
                  className="text-xs text-muted-foreground"
                >
                  Length (cm)
                </label>
                <Input
                  id="edit-dimensions.length"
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
                <label
                  htmlFor="edit-dimensions.width"
                  className="text-xs text-muted-foreground"
                >
                  Width (cm)
                </label>
                <Input
                  id="edit-dimensions.width"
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
                <label
                  htmlFor="edit-dimensions.height"
                  className="text-xs text-muted-foreground"
                >
                  Height (cm)
                </label>
                <Input
                  id="edit-dimensions.height"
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
            <label htmlFor="edit-tags" className="text-sm font-medium text-foreground">
              Tags (optional, comma-separated)
            </label>
            <Input
              id="edit-tags"
              {...register("tags")}
              placeholder="e.g. handmade, wooden, gift"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="edit-isActive"
              {...register("isActive")}
              className="h-4 w-4 rounded border-input"
            />
            <label htmlFor="edit-isActive" className="text-sm font-medium text-foreground">
              List as active (visible in store)
            </label>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border/70 pt-4">
            <Button type="submit" disabled={updateProduct.isPending} className="gap-2">
              {updateProduct.isPending && (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              )}
              Save changes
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
