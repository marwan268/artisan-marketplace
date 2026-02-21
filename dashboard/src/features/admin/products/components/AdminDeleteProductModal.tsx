import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Product } from "@/services/api/products";

interface AdminDeleteProductModalProps {
  product: Product | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function AdminDeleteProductModal({
  product,
  isSubmitting,
  onCancel,
  onConfirm,
}: AdminDeleteProductModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-2xl">
        <h3 className="text-lg font-semibold">Delete product?</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          This will permanently remove <span className="font-medium text-foreground">{product.name}</span>
          . This action cannot be undone.
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
            Confirm delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AdminDeleteProductModal;
