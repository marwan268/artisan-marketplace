import { Euro, ShoppingCart, Package, Star } from "lucide-react";

import { StatCard } from "@/components/dashboard/StatCard";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { StockAlerts } from "@/components/dashboard/StockAlerts";
import { mockCommandes } from "@/data/mock";
import { useProducts } from "@/context/ProductsContext";
import { useArtisan } from "@/context/ArtisanContext";

export function Dashboard() {
  const { artisan } = useArtisan();
  const { products } = useProducts();
  const totalRevenue = mockCommandes
    .filter((c) => c.statut === "LIVREE" || c.statut === "EN_PRODUCTION" || c.statut === "ACCEPTEE")
    .reduce((sum, c) => sum + c.montantTotal, 0);

  const pendingOrders = mockCommandes.filter(
    (c) => c.statut === "EN_ATTENTE"
  ).length;

  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Tableau de bord
        </h1>
        <p className="text-muted-foreground mt-1">
          Bienvenue, {artisan.prenom} {artisan.nom}
        </p>
      </header>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Indicateurs clés"
      >
        <StatCard
          title="Chiffre d'affaires"
          value={`${totalRevenue} DH`}
          trend={{ value: "+12.5% ce mois", positive: true }}
          icon={Euro}
        />
        <StatCard
          title="Commandes"
          value={mockCommandes.length}
          subtitle={`${pendingOrders} en attente`}
          icon={ShoppingCart}
        />
        <StatCard
          title="Produits"
          value={products.length}
          subtitle={
            outOfStockCount > 0
              ? `${outOfStockCount} en rupture`
              : "Tous en stock"
          }
          icon={Package}
        />
        <StatCard
          title="Note moyenne"
          value={`${artisan.noteMoyenne}/5`}
          subtitle="Basé sur 24 avis"
          icon={Star}
        />
      </section>

      <section
        className="grid gap-6 lg:grid-cols-2"
        aria-label="Activité récente"
      >
        <RecentOrders orders={mockCommandes} />
        <StockAlerts products={products} />
      </section>
    </div>
  );
}
