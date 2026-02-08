import { ProductCard } from "./ProductCard";
import type { Produit, Categorie } from "@/types";

interface ProductListProps {
  products: Produit[];
  categories: Categorie[];
  onDelete: (product: Produit) => void;
}

export function ProductList({
  products,
  categories,
  onDelete,
}: ProductListProps) {
  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.nom ?? "";

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-12 text-center">
        <p className="text-muted-foreground">
          Aucun produit pour le moment.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Cliquez sur &quot;Ajouter un produit&quot; pour commencer.
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      role="list"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          categoryName={getCategoryName(product.categorieId)}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
