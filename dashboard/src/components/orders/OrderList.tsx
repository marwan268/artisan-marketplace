import { OrderCard } from "./OrderCard";
import type { Commande } from "@/types";

interface OrderListProps {
  orders: Commande[];
  onMarkShipped?: (order: Commande) => void;
}

export function OrderList({ orders, onMarkShipped }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-12 text-center">
        <p className="text-muted-foreground">Aucune commande pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" role="list">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onMarkShipped={onMarkShipped}
        />
      ))}
    </div>
  );
}
