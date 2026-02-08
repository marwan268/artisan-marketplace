import { useState } from "react";
import { Euro, ShoppingCart, Clock, Package } from "lucide-react";

import { OrderList } from "@/components/orders/OrderList";
import { StatCard } from "@/components/dashboard/StatCard";
import { mockCommandes } from "@/data/mock";
import type { Commande } from "@/types";

export function Orders() {
  const [orders, setOrders] = useState<Commande[]>(mockCommandes);

  const totalRevenue = orders
    .filter(
      (c) =>
        c.statut === "LIVREE" ||
        c.statut === "EN_PRODUCTION" ||
        c.statut === "ACCEPTEE"
    )
    .reduce((sum, c) => sum + c.montantTotal, 0);

  const pendingCount = orders.filter((c) => c.statut === "EN_ATTENTE").length;
  const inProgressCount = orders.filter(
    (c) => c.statut === "EN_PRODUCTION" || c.statut === "ACCEPTEE"
  ).length;

  const handleMarkShipped = (order: Commande) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, statut: "LIVREE" as const } : o
      )
    );
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Commandes
        </h1>
        <p className="text-muted-foreground mt-1">
          Gérez vos commandes clients
        </p>
      </header>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Résumé des commandes"
      >
        <StatCard
          title="Total commandes"
          value={orders.length}
          icon={ShoppingCart}
        />
        <StatCard
          title="En attente"
          value={pendingCount}
          icon={Clock}
        />
        <StatCard
          title="En cours"
          value={inProgressCount}
          icon={Package}
        />
        <StatCard
          title="Chiffre d'affaires"
          value={`${totalRevenue} DH`}
          icon={Euro}
        />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Liste des commandes</h2>
        <OrderList orders={orders} onMarkShipped={handleMarkShipped} />
      </section>
    </div>
  );
}
