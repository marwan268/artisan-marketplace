import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useGetMyOrders } from "@/features/orders/api/use-get-my-orders";
import { useCreateOrder } from "@/features/orders/api/use-create-order";
import { getApiErrorMessage } from "@/services/api/errors";
import type { CreateOrderInput } from "@/services/api/orders";
import { selectCartSubtotal, useCartStore } from "@/stores/cart.store";

const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  address: z.string().trim().min(1, "Address is required"),
  city: z.string().trim().min(1, "City is required"),
  postalCode: z.string().trim().min(1, "Postal code is required"),
  country: z.string().trim().min(1, "Country is required"),
  phone: z.string().trim().min(6, "Phone is required"),
  email: z.string().trim().email("Invalid email"),
  paymentMethod: z.enum(["cod"]),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

const SHIPPING_PRICE = 0;
const TAX_RATE = 0.1;

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Checkout() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore(selectCartSubtotal);
  const clearCart = useCartStore((state) => state.clearCart);
  const { data: currentUserResponse } = useGetCurrentUser();
  const { data: ordersResponse } = useGetMyOrders();
  const { mutateAsync, isPending } = useCreateOrder();

  const taxPrice = useMemo(() => Number((subtotal * TAX_RATE).toFixed(2)), [subtotal]);
  const total = subtotal + SHIPPING_PRICE + taxPrice;
  const currentUser = currentUserResponse?.data?.user;
  const previousOrders = ordersResponse?.data?.orders ?? [];
  const latestShippingAddress = previousOrders[0]?.shippingAddress;

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      postalCode: "",
      country: "Morocco",
      phone: "",
      email: "",
      paymentMethod: "cod",
      notes: "",
    },
  });

  useEffect(() => {
    if (!currentUser) return;
    form.setValue("firstName", currentUser.firstName ?? "");
    form.setValue("lastName", currentUser.lastName ?? "");
    form.setValue("email", currentUser.email ?? "");
  }, [currentUser, form]);

  useEffect(() => {
    if (!latestShippingAddress) return;

    const currentAddress = form.getValues("address");
    const currentCity = form.getValues("city");
    const currentPostalCode = form.getValues("postalCode");
    const currentCountry = form.getValues("country");
    const currentPhone = form.getValues("phone");

    if (!currentAddress) form.setValue("address", latestShippingAddress.address ?? "");
    if (!currentCity) form.setValue("city", latestShippingAddress.city ?? "");
    if (!currentPostalCode) form.setValue("postalCode", latestShippingAddress.postalCode ?? "");
    if (!currentCountry) form.setValue("country", latestShippingAddress.country ?? "");
    if (!currentPhone) form.setValue("phone", latestShippingAddress.phone ?? "");
  }, [form, latestShippingAddress]);

  const onSubmit = async (values: CheckoutValues) => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    const groupedBySeller = items.reduce<Record<string, typeof items>>((acc, item) => {
      const key = item.sellerId || "unknown-seller";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {});

    const groups = Object.values(groupedBySeller);
    if (groups.some((group) => group.some((item) => !item.sellerId))) {
      toast.error("Some products are missing artisan info. Please refresh and try again.");
      return;
    }

    try {
      const orderIds: string[] = [];

      for (const groupItems of groups) {
        const groupSubtotal = groupItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );
        const groupTax = Number((groupSubtotal * TAX_RATE).toFixed(2));

        const payload: CreateOrderInput = {
          orderItems: groupItems.map((item) => ({
            product: item.productId,
            quantity: item.quantity,
            price: item.price,
            name: item.name,
            image: item.image || "https://placehold.co/200x200.png",
          })),
          shippingAddress: {
            firstName: values.firstName,
            lastName: values.lastName,
            address: values.address,
            city: values.city,
            postalCode: values.postalCode,
            country: values.country,
            phone: values.phone,
            email: values.email,
          },
          shippingPrice: SHIPPING_PRICE,
          taxPrice: groupTax,
          notes: values.notes?.trim() || undefined,
        };

        const response = await mutateAsync(payload);
        const order = response.data.order;
        const orderId = order.id ?? order._id;
        if (orderId) {
          orderIds.push(orderId);
        }
      }

      clearCart();
      toast.success(
        orderIds.length > 1
          ? `${orderIds.length} orders placed successfully.`
          : "Order placed successfully.",
      );
      const params = new URLSearchParams();
      if (orderIds[0]) params.set("orderId", orderIds[0]);
      if (orderIds.length > 1) params.set("orderIds", orderIds.join(","));
      navigate(`/checkout/success${params.toString() ? `?${params.toString()}` : ""}`, {
        replace: true,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to place order."));
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete your shipping details and place your order.
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="space-y-4 py-12 text-center">
            <p className="text-lg font-medium">No items in cart.</p>
            <Button asChild>
              <Link to="/products">Go to products</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <section className="space-y-6">
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" {...form.register("firstName")} />
                  {form.formState.errors.firstName && (
                    <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" {...form.register("lastName")} />
                  {form.formState.errors.lastName && (
                    <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...form.register("address")} />
                  {form.formState.errors.address && (
                    <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" {...form.register("city")} />
                  {form.formState.errors.city && (
                    <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postalCode">Postal code</Label>
                  <Input id="postalCode" {...form.register("postalCode")} />
                  {form.formState.errors.postalCode && (
                    <p className="text-xs text-destructive">{form.formState.errors.postalCode.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" {...form.register("country")} />
                  {form.formState.errors.country && (
                    <p className="text-xs text-destructive">{form.formState.errors.country.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" {...form.register("phone")} />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...form.register("email")} />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3">
                  <input
                    type="radio"
                    value="cod"
                    className="h-4 w-4"
                    {...form.register("paymentMethod")}
                  />
                  <div>
                    <p className="text-sm font-medium">Cash on Delivery</p>
                    <p className="text-xs text-muted-foreground">Pay when your order arrives.</p>
                  </div>
                </label>
                <div className="space-y-1.5">
                  <Label htmlFor="notes">Order notes (optional)</Label>
                  <Textarea
                    id="notes"
                    rows={4}
                    placeholder="Delivery notes, phone preference, etc."
                    {...form.register("notes")}
                  />
                  {form.formState.errors.notes && (
                    <p className="text-xs text-destructive">{form.formState.errors.notes.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </section>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-h-56 space-y-3 overflow-auto pr-1">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between gap-2 text-sm">
                      <span className="line-clamp-1 flex-1">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.quantity * item.price)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{formatCurrency(SHIPPING_PRICE)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(taxPrice)}</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-bold">{formatCurrency(total)}</span>
                </div>
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "Placing order..." : "Place order"}
                </Button>
                <Button type="button" variant="outline" className="w-full" asChild>
                  <Link to="/cart">Back to cart</Link>
                </Button>
              </CardContent>
            </Card>
          </aside>
        </form>
      )}
    </main>
  );
}

export default Checkout;
