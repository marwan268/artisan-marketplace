import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { getApiErrorMessage } from "@/services/api/errors";
import type { CreateOrderInput } from "@/services/api/orders";
import { selectCartSubtotal, useCartStore } from "@/stores/cart.store";

const SHIPPING_PRICE = 0;
const TAX_RATE = 0.1;

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

function Checkout() {
  const { t, i18n } = useTranslation();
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
  const cartItemNames = items.map((item) => item.name).filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    cartItemNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const checkoutSchema = useMemo(
    () =>
      z.object({
        firstName: z.string().trim().min(1, t("checkout.firstNameRequired")),
        lastName: z.string().trim().min(1, t("checkout.lastNameRequired")),
        address: z.string().trim().min(1, t("checkout.addressRequired")),
        city: z.string().trim().min(1, t("checkout.cityRequired")),
        postalCode: z.string().trim().min(1, t("checkout.postalCodeRequired")),
        country: z.string().trim().min(1, t("checkout.countryRequired")),
        phone: z.string().trim().min(6, t("checkout.phoneRequired")),
        email: z.string().trim().email(t("checkout.invalidEmail")),
        paymentMethod: z.enum(["cod"]),
        notes: z.string().max(500, t("checkout.notesTooLong")).optional(),
      }),
    [t],
  );
  type CheckoutValues = z.infer<typeof checkoutSchema>;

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
      toast.error(t("checkout.cartEmptyToast"));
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
      toast.error(t("checkout.missingArtisanToast"));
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
          ? t("checkout.orderPlacedMultiple", { count: orderIds.length })
          : t("checkout.orderPlacedSingle"),
      );
      const params = new URLSearchParams();
      if (orderIds[0]) params.set("orderId", orderIds[0]);
      if (orderIds.length > 1) params.set("orderIds", orderIds.join(","));
      navigate(`/checkout/success${params.toString() ? `?${params.toString()}` : ""}`, {
        replace: true,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("checkout.placeOrderFailed")));
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)]">
          {t("checkout.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("checkout.subtitle")}
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="space-y-4 py-12 text-center">
            <p className="text-lg font-medium">{t("checkout.emptyCart")}</p>
            <Button asChild>
              <Link to="/products">{t("checkout.goToProducts")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <section className="space-y-6">
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>{t("checkout.shippingAddress")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">{t("checkout.firstName")}</Label>
                  <Input id="firstName" {...form.register("firstName")} />
                  {form.formState.errors.firstName && (
                    <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">{t("checkout.lastName")}</Label>
                  <Input id="lastName" {...form.register("lastName")} />
                  {form.formState.errors.lastName && (
                    <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="address">{t("checkout.address")}</Label>
                  <Input id="address" {...form.register("address")} />
                  {form.formState.errors.address && (
                    <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">{t("checkout.city")}</Label>
                  <Input id="city" {...form.register("city")} />
                  {form.formState.errors.city && (
                    <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postalCode">{t("checkout.postalCode")}</Label>
                  <Input id="postalCode" {...form.register("postalCode")} />
                  {form.formState.errors.postalCode && (
                    <p className="text-xs text-destructive">{form.formState.errors.postalCode.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="country">{t("checkout.country")}</Label>
                  <Input id="country" {...form.register("country")} />
                  {form.formState.errors.country && (
                    <p className="text-xs text-destructive">{form.formState.errors.country.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">{t("checkout.phone")}</Label>
                  <Input id="phone" {...form.register("phone")} />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="email">{t("checkout.email")}</Label>
                  <Input id="email" type="email" {...form.register("email")} />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle>{t("checkout.paymentMethod")}</CardTitle>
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
                    <p className="text-sm font-medium">{t("checkout.cashOnDelivery")}</p>
                    <p className="text-xs text-muted-foreground">{t("checkout.payOnArrival")}</p>
                  </div>
                </label>
                <div className="space-y-1.5">
                  <Label htmlFor="notes">{t("checkout.orderNotesOptional")}</Label>
                  <Textarea
                    id="notes"
                    rows={4}
                    placeholder={t("checkout.notesPlaceholder")}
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
                <CardTitle>{t("checkout.orderSummary")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-h-56 space-y-3 overflow-auto pr-1">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between gap-2 text-sm">
                      <span className="line-clamp-1 flex-1">
                        {translateDynamic(item.name)} x{item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.quantity * item.price)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("checkout.subtotal")}</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("checkout.shipping")}</span>
                  <span>{formatCurrency(SHIPPING_PRICE)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("checkout.tax")}</span>
                  <span>{formatCurrency(taxPrice)}</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{t("checkout.total")}</span>
                  <span className="text-lg font-bold">{formatCurrency(total)}</span>
                </div>
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? t("checkout.placingOrder") : t("checkout.placeOrder")}
                </Button>
                <Button type="button" variant="outline" className="w-full" asChild>
                  <Link to="/cart">{t("checkout.backToCart")}</Link>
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
