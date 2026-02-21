import { LoaderCircle, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/services/api/products";
import {
  formatDate,
  formatPrice,
  formatStockStatusLabel,
  getStockBadgeClass,
  getStockStatus,
} from "@/features/admin/products/utils";

interface AdminProductsTableProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  deletingProductId?: string;
  onDelete: (product: Product) => void;
}

const formatSellerName = (product: Product) => {
  if (!product.seller || typeof product.seller === "string") return "Unknown seller";
  const fullName = `${product.seller.firstName ?? ""} ${product.seller.lastName ?? ""}`.trim();
  return fullName || product.seller.email || "Unknown seller";
};

const getProductId = (product: Product) => product._id ?? product.id ?? "";

function AdminProductsTable({
  products,
  isLoading,
  isError,
  errorMessage,
  deletingProductId,
  onDelete,
}: AdminProductsTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        <span>Loading products...</span>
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
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/30">
            <th className="px-4 py-3 font-medium text-muted-foreground">Product</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Seller</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Price</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Quantity</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Stock</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Categories</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Created</th>
            <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const imageUrl = product.images?.[0];
            const categoriesLabel = product.categories?.length
              ? product.categories.map((category) => category.name).join(", ")
              : "-";
            const stockStatus = getStockStatus(product.quantity);
            const productId = getProductId(product);
            const isDeleting = Boolean(productId) && deletingProductId === productId;

            return (
              <tr key={productId || product.name} className={cn("border-b border-border/50 hover:bg-muted/20")}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {imageUrl ? (
                      <img src={imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{product.name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatSellerName(product)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatPrice(product.price)}</td>
                <td className="px-4 py-3 text-muted-foreground">{product.quantity}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                      getStockBadgeClass(stockStatus),
                    )}
                  >
                    {formatStockStatusLabel(stockStatus)}
                  </span>
                </td>
                <td className="max-w-[160px] truncate px-4 py-3 text-muted-foreground" title={categoriesLabel}>
                  {categoriesLabel}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(product.createdAt)}</td>
                <td className="px-4 py-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    onClick={() => onDelete(product)}
                    disabled={isDeleting || !productId}
                  >
                    {isDeleting && <LoaderCircle className="size-4 animate-spin" />}
                    Delete
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AdminProductsTable;
