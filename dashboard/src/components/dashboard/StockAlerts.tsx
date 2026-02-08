import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Produit } from "@/types";

interface StockAlertsProps {
  products: Produit[];
}

export function StockAlerts({ products }: StockAlertsProps) {
  const outOfStock = products.filter((p) => p.stock === 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 3);

  const alerts = [
    ...outOfStock.map((p) => ({
      product: p,
      type: "Rupture de stock" as const,
      urgent: true,
    })),
    ...lowStock.map((p) => ({
      product: p,
      type: `Stock faible (${p.stock} restant${p.stock > 1 ? "s" : ""})` as const,
      urgent: false,
    })),
  ];

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Alertes de stock</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Aucune alerte pour le moment.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Alertes de stock</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4" role="list">
          {alerts.map(({ product, type, urgent }) => (
            <li
              key={product.id}
              className="flex items-center gap-3 rounded-lg border bg-card p-4"
            >
              <div
                className={cn(
                  "rounded-full p-2",
                  urgent ? "bg-destructive/10 text-destructive" : "bg-amber-100 text-amber-700"
                )}
                aria-hidden
              >
                <AlertTriangle className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{product.nom}</p>
                <p
                  className={cn(
                    "text-sm font-medium",
                    urgent ? "text-destructive" : "text-amber-700"
                  )}
                >
                  {type}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/produits/${product.id}/modifier`}>
                  Réapprovisionner
                </Link>
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="link" className="mt-4 w-full" asChild>
          <Link to="/produits">Gérer les produits</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

