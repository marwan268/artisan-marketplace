import { Link } from "react-router-dom";
import { Eye } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface RecentOrdersProps {
  orders: Commande[];
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Commandes récentes</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4" role="list">
          {orders.slice(0, 4).map((order) => (
            <li
              key={order.id}
              className="flex flex-col gap-2 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{order.id}</p>
                <p className="text-sm text-muted-foreground">
                  {order.client.prenom} {order.client.nom}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-foreground">
                  {order.montantTotal} DH
                </span>
                <Badge
                  variant={statutVariants[order.statut] ?? "secondary"}
                >
                  {statutLabels[order.statut] ?? order.statut}
                </Badge>
                <Button variant="ghost" size="icon-sm" asChild>
                  <Link to={`/commandes/${order.id}`} aria-label="Voir les détails">
                    <Eye className="size-4" />
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {orders.length > 0 && (
          <Button variant="link" className="mt-4 w-full" asChild>
            <Link to="/commandes">Voir toutes les commandes</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

