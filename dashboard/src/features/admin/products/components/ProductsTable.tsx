import { LoaderCircle, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/services/api/products";
import { formatDate, formatPrice, getStockStatus } from "@/features/admin/products/utils";

interface ProductsTableProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  hasSearch: boolean;
  onClearSearch: () => void;
}

function ProductsTable({
  products,
  isLoading,
  isError,
  errorMessage,
  hasSearch,
  onClearSearch,
}: ProductsTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        <span>Loading your products...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 py-8 text-center text-sm text-rose-700">
        {errorMessage}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
        <Package className="h-12 w-12 opacity-50" />
        <p className="text-sm">No products found.</p>
        {hasSearch && (
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            Clear search
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">Image</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Name</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Price</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Quantity</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Stock</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Categories</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Created</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductsTableRow key={product._id} product={product} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductsTableRow({ product }: { product: Product }) {
  const imageUrl = product.images?.[0];
  const categoriesLabel = product.categories?.length
    ? product.categories.map((c) => c.name).join(", ")
    : "—";
  const stockStatus = getStockStatus(product.quantity);

  return (
    <tr className={cn("border-b border-border/50 hover:bg-muted/20")}>
      <td className="px-4 py-3">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
            <Package className="h-5 w-5" />
          </div>
        )}
      </td>
      <td className="px-4 py-3 font-medium text-foreground">{product.name}</td>
      <td className="px-4 py-3 text-muted-foreground">{formatPrice(product.price)}</td>
      <td className="px-4 py-3 text-muted-foreground">{product.quantity}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
            stockStatus === "in_stock" && "border-emerald-300 bg-emerald-50 text-emerald-700",
            stockStatus === "low_stock" && "border-amber-300 bg-amber-50 text-amber-700",
            stockStatus === "out_of_stock" && "border-rose-300 bg-rose-50 text-rose-700",
          )}
        >
          {stockStatus === "in_stock" && "In stock"}
          {stockStatus === "low_stock" && "Low stock"}
          {stockStatus === "out_of_stock" && "Out of stock"}
        </span>
      </td>
      <td className="max-w-[160px] truncate px-4 py-3 text-muted-foreground" title={categoriesLabel}>
        {categoriesLabel}
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(product.createdAt)}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="h-8 text-xs">
            Edit
          </Button>
          <Button variant="ghost" size="sm" className="h-8 text-xs text-rose-600 hover:text-rose-700">
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}

export default ProductsTable;
