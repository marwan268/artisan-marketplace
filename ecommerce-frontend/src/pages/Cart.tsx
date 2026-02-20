import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectCartCount, selectCartSubtotal, useCartStore } from "@/stores/cart.store";

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Cart() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalItems = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectCartSubtotal);

  const handleProceedToCheckout = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must sign in to proceed to checkout.");
      navigate("/?auth=login");
      return;
    }
    navigate("/checkout");
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)]">
          Shopping Cart
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <p className="text-lg font-medium text-foreground">Your cart is empty.</p>
            <p className="text-sm text-muted-foreground">
              Add products to your cart and continue to checkout.
            </p>
            <Button asChild>
              <Link to="/products">Continue shopping</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <section className="space-y-4">
            {items.map((item) => (
              <Card
                key={item.productId}
                className="rounded-2xl border-border/70 py-0 shadow-sm"
              >
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-24 overflow-hidden rounded-xl border border-border/60 bg-muted">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                          No image
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="line-clamp-1 text-base font-semibold text-foreground transition hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.artisanName}</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="inline-flex h-10 items-center rounded-md border border-border bg-background">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground"
                        onClick={() => setQuantity(item.productId, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="inline-flex w-10 items-center justify-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        className="inline-flex h-10 w-10 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-40"
                        onClick={() => setQuantity(item.productId, item.quantity + 1)}
                        disabled={item.maxStock > 0 && item.quantity >= item.maxStock}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="min-w-20 text-right text-sm font-semibold text-foreground">
                      {formatCurrency(item.quantity * item.price)}
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        removeItem(item.productId);
                        toast.success("Product removed from cart");
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Items</span>
                  <span className="font-medium">{totalItems}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold">Total</span>
                  <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
                </div>
                <Button className="w-full" onClick={handleProceedToCheckout}>
                  Proceed to checkout
                </Button>
                <Button type="button" variant="outline" className="w-full" onClick={clearCart}>
                  Clear cart
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
