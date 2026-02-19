import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-10">
      <Card className="rounded-2xl border-border/70">
        <CardHeader className="items-center text-center">
          <CheckCircle2 className="h-14 w-14 text-emerald-500" />
          <CardTitle className="text-2xl">Order placed successfully</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            Your order has been created and is now pending confirmation.
          </p>
          {orderId && (
            <p className="text-sm">
              Order ID: <span className="font-semibold">{orderId}</span>
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link to="/orders">Go to my orders</Link>
            </Button>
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
