import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductList } from "@/components/products/ProductList";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { mockCategories } from "@/data/mock";
import { useProducts } from "@/context/ProductsContext";
import type { Produit } from "@/types";

export function Products() {
  const { products, removeProduct } = useProducts();
  const [deleteTarget, setDeleteTarget] = useState<Produit | null>(null);

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      removeProduct(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Produits
          </h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos produits et votre inventaire
          </p>
        </div>
        <Button asChild>
          <Link to="/produits/nouveau">
            <Plus className="size-4" />
            Ajouter un produit
          </Link>
        </Button>
      </header>

      <ProductList
        products={products}
        categories={mockCategories}
        onDelete={(p) => setDeleteTarget(p)}
      />

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer le produit</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer &quot;{deleteTarget?.nom}&quot; ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
