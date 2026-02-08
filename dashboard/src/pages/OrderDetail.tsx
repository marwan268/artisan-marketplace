import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockCommandes } from "@/data/mock";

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

export function OrderDetail() {
  const { id } = useParams();
  const order = mockCommandes.find((c) => c.id === id);

  if (!order) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/commandes">
            <ArrowLeft className="size-4" />
            Retour
          </Link>
        </Button>
        <p className="text-muted-foreground">Commande introuvable.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/commandes">
          <ArrowLeft className="size-4" />
          Retour
        </Link>
      </Button>

      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {order.id}
          </h1>
          <p className="text-muted-foreground mt-1">
            Date: {order.date}
          </p>
        </div>
        <Badge variant={statutVariants[order.statut] ?? "secondary"}>
          {statutLabels[order.statut] ?? order.statut}
        </Badge>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="font-medium">
              {order.client.prenom} {order.client.nom}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.client.email}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Récapitulatif</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{order.montantTotal} DH</p>
            <p className="text-sm text-muted-foreground">
              {order.articles.reduce((sum, a) => sum + a.quantite, 0)} article(s)
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Articles</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y" role="list">
            {order.articles.map((item, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">{item.produit.nom}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.prixUnitaire} DH × {item.quantite}
                  </p>
                </div>
                <p className="font-semibold">
                  {item.prixUnitaire * item.quantite} DH
                </p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
