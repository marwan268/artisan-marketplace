import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Produit } from "@/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Produit;
  categoryName?: string;
  onDelete: (product: Produit) => void;
}

export function ProductCard({
  product,
  categoryName,
  onDelete,
}: ProductCardProps) {
  const mainPhoto = product.photos[0];
  const isOutOfStock = product.stock === 0;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-shadow hover:shadow-md",
        isOutOfStock && "opacity-75"
      )}
    >
      <div className="aspect-square bg-muted relative">
        {mainPhoto ? (
          <img
            src={mainPhoto}
            alt={product.nom}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <span className="text-4xl">📦</span>
          </div>
        )}
        {isOutOfStock && (
          <Badge
            variant="destructive"
            className="absolute top-2 right-2"
          >
            Rupture
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold leading-tight line-clamp-2">
            {product.nom}
          </h3>
          {categoryName && (
            <p className="text-xs text-muted-foreground">{categoryName}</p>
          )}
          <p className="text-lg font-bold text-primary">{product.prix} DH</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Stock: {product.stock}</span>
            <span>•</span>
            <span>Délai: {product.delaiDeFabrication} jours</span>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link to={`/produits/${product.id}/modifier`}>
              <Pencil className="size-4" />
              Modifier
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(product)}
            aria-label={`Supprimer ${product.nom}`}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
