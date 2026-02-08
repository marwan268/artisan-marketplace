import { Link } from "react-router-dom";
import { Eye, Truck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Commande } from "@/types";

const statutLabels: Record<string, string> = {
  EN_ATTENTE: "En attente",
  ACCEPTEE: "Acceptée",
  EN_PRODUCTION: "En cours",
  LIVREE: "Livré",
  REFUSEE: "Refusée",
  ANNULEE: "Annulée",
};

const statutVariants: Record<string, "secondary" | "default" | "success" | "warning" | "info" | "destructive"> = {
  EN_ATTENTE: "secondary",
  ACCEPTEE: "info",
  EN_PRODUCTION: "default",
  LIVREE: "success",
  REFUSEE: "destructive",
  ANNULEE: "secondary",
};

interface OrderCardProps {
  order: Commande;
  onMarkShipped?: (order: Commande) => void;
}

export function OrderCard({ order, onMarkShipped }: OrderCardProps) {
  const canMarkShipped =
    order.statut === "EN_PRODUCTION" || order.statut === "ACCEPTEE";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{order.id}</span>
              <Badge variant={statutVariants[order.statut] ?? "secondary"}>
                {statutLabels[order.statut] ?? order.statut}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {order.client.prenom} {order.client.nom}
            </p>
            <p className="text-xs text-muted-foreground">{order.client.email}</p>
            <p className="text-xs text-muted-foreground">Date: {order.date}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <p className="text-lg font-bold">{order.montantTotal} DH</p>
            <p className="text-xs text-muted-foreground">
              {order.articles.reduce((sum, a) => sum + a.quantite, 0)} article(s)
            </p>
          </div>
        </div>

        <div className="border-t bg-muted/30 px-4 py-3">
          <ul className="space-y-1 text-sm" role="list">
            {order.articles.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {item.produit.nom} x{item.quantite}
                </span>
                <span className="text-muted-foreground">
                  {item.prixUnitaire * item.quantite} DH
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-2 p-4">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/commandes/${order.id}`}>
              <Eye className="size-4" />
              Détails
            </Link>
          </Button>
          {canMarkShipped && onMarkShipped && (
            <Button
              size="sm"
              onClick={() => onMarkShipped(order)}
            >
              <Truck className="size-4" />
              Marquer expédié
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
