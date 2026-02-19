import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const orderIds = (searchParams.get("orderIds") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const allOrderIds = orderIds.length > 0 ? orderIds : orderId ? [orderId] : [];

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-10">
      <Card className="rounded-2xl border-border/70">
        <CardHeader className="items-center text-center">
          <CheckCircle2 className="h-14 w-14 text-emerald-500" />
          <CardTitle className="text-2xl">Order placed successfully</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            {allOrderIds.length > 1
              ? "Your orders have been created and are now pending confirmation."
              : "Your order has been created and is now pending confirmation."}
          </p>
          {allOrderIds.length > 0 && (
            <div className="space-y-2 text-sm">
              {allOrderIds.map((id) => (
                <p key={id}>
                  Order ID: <span className="font-semibold">{id}</span>
                </p>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            {orderId ? (
              <Button asChild>
                <Link to={`/orders/${orderId}`}>View order details</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link to="/orders">Go to my orders</Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/products">Continue shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default CheckoutSuccess;
